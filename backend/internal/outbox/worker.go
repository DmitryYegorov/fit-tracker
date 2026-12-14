package outbox

import (
	"context"
	"database/sql"
	"encoding/json"
	"log/slog"
	"time"

	"github.com/segmentio/kafka-go"
)

type OutboxEvent struct {
	ID        string
	EventType string
	Payload   json.RawMessage
}

type Worker struct {
	db      *sql.DB
	writter *kafka.Writer
}

func NewWorker(db *sql.DB, kafkaBroker string) *Worker {
	return &Worker{
		db: db,
		writter: &kafka.Writer{
			Addr:         kafka.TCP(kafkaBroker),
			Topic:        "workout.events",
			Balancer:     &kafka.LeastBytes{},
			BatchTimeout: 10 * time.Millisecond,
		},
	}
}

func (w *Worker) Run(ctx context.Context) {
	ticker := time.NewTicker(10 * time.Millisecond)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			w.writter.Close()
		case <-ticker.C:
			w.processEvents(ctx)
		}
	}
}

func (w *Worker) processEvents(ctx context.Context) {
	rows, err := w.db.QueryContext(ctx, `
		SELECT id, event_type, payload 
		FROM outbox 
		WHERE processed = false 
		ORDER BY created_at ASC 
		LIMIT 100
	`)
	if err != nil {
		slog.Error("failed to query outbox", "err", err)
		return
	}
	defer rows.Close()

	for rows.Next() {
		var event OutboxEvent
		if err := rows.Scan(&event.ID, &event.EventType, &event.Payload); err != nil {
			slog.Error("failed to scan outbox event", "err", err)
			continue
		}

		err := w.writter.WriteMessages(ctx, kafka.Message{
			Key:   []byte(event.ID),
			Value: event.Payload,
		})
		if err != nil {
			slog.Error("failed to send to kafka", "err", err, "event_id", event.ID)
			continue
		}

		_, err = w.db.ExecContext(ctx, `
			UPDATE outbox SET processed = true, processed_at = now() WHERE id = $1
		`, event.ID)
		if err != nil {
			slog.Error("failed to mark event processed", "err", err, "event_id", event.ID)
		}
	}
}
