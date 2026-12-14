package analytics

import (
	"context"
	"encoding/json"
	"log/slog"

	"github.com/segmentio/kafka-go"
)

type WorkoutFinishedEvent struct {
	UserID    string  `json:"user_id"`
	SessionID string  `json:"session_id"`
	Volume    float64 `json:"volume"`
	Sets      int     `json:"sets"`
}

type Consumer struct {
	service *Service
	reader  *kafka.Reader
}

func NewConsumer(service *Service, kafkaBroker string) *Consumer {
	return &Consumer{
		service: service,
		reader: kafka.NewReader(kafka.ReaderConfig{
			Brokers:  []string{kafkaBroker},
			Topic:    "workout.events",
			GroupID:  "fit-tracker-analytics",
			MinBytes: 1,
			MaxBytes: 10e6,
		}),
	}
}

func (c *Consumer) Run(ctx context.Context) {
	for {
		msg, err := c.reader.ReadMessage(ctx)
		if err != nil {
			if ctx.Err() != nil {
				slog.Info("consumer stopped due to context cancel")
				c.reader.Close()
				return
			}
			slog.Error("failed to read message", "err", err)
			continue
		}

		var event WorkoutFinishedEvent
		if err := json.Unmarshal(msg.Value, &event); err != nil {
			slog.Error("failed to unmarshal event", "err", err)
			continue
		}

		if err := c.service.HandleWorkoutFinished(ctx, event); err != nil {
			slog.Error("failed to handle workout.finished", "err", err, "session_id", event.SessionID)
			continue
		}
	}
}
