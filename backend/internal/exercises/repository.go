package exercises

import (
	"context"
	"database/sql"
	"log/slog"
)

type exercisesRepository struct {
	db *sql.DB
}

type exerciseRecord struct {
	Name        string `db:"name"`
	MuscleGroup string `db:"muscle_group"`
	Description string `db:"description"`
	Equipment   string `db:"equipment"`
	CreatedBy   string `db:"created_by"`
}

func NewExercisesRepository(db *sql.DB) *exercisesRepository {
	return &exercisesRepository{db: db}
}

func (r *exercisesRepository) CreateExercise(ctx context.Context, record exerciseRecord) (*Exercise, error) {
	var exercise Exercise
	err := r.db.QueryRowContext(ctx,
		`INSERT INTO exercises (name, muscle_group, description, equipment, created_by) VALUES ($1, $2, $3, $4, $5)
		RETURNING id, name, muscle_group, description, equipment, created_by`,
		record.Name, record.MuscleGroup, record.Description, record.Equipment, record.CreatedBy,
	).Scan(&exercise.ID, &exercise.Name, &exercise.MuscleGroup, &exercise.Description, &exercise.Equipment, &exercise.CreatedBy)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		slog.ErrorContext(ctx, "failed to insert exercise", "err", err, "record", record)
		return nil, err
	}
	return &exercise, nil
}

func (r *exercisesRepository) GetAllExercises(ctx context.Context) ([]Exercise, error) {
	rows, err := r.db.QueryContext(ctx, `SELECT id, name, muscle_group, description, equipment, created_by FROM exercises`)
	if err != nil {
		slog.ErrorContext(ctx, "failed to query exercises", "err", err)
		return nil, err
	}
	defer rows.Close()

	exercises := []Exercise{}
	for rows.Next() {
		var exercise Exercise
		if err := rows.Scan(&exercise.ID, &exercise.Name, &exercise.MuscleGroup, &exercise.Description, &exercise.Equipment, &exercise.CreatedBy); err != nil {
			slog.ErrorContext(ctx, "failed to scan exercise", "err", err)
			return nil, err
		}
		exercises = append(exercises, exercise)
	}
	return exercises, nil
}
