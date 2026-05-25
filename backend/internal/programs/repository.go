package programs

import (
	"context"
	"database/sql"
	"fmt"
)

type programsRepository struct {
	db *sql.DB
}

type createProgramRecord struct {
	CreatedBy   string
	Name        string
	Description string
	IsActive    bool
	Days        []createDayRecord
}

type createDayRecord struct {
	DayNumber uint
	Notes     string
	Exercises []createDayExerciseRecord
}

type createDayExerciseRecord struct {
	ExerciseID string
	SetsMin    int
	SetsMax    *int
	RepsMin    int
	RepsMax    *int
}

func NewRepository(db *sql.DB) *programsRepository {
	return &programsRepository{db: db}
}

func (r *programsRepository) CreateProgram(ctx context.Context, input createProgramRecord) (*Program, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	var program Program
	err = tx.QueryRowContext(ctx, `
		INSERT INTO programs (created_by, name, description, is_active)
		VALUES ($1, $2, $3, $4)
		RETURNING id, created_by, name, description, is_active, created_at, updated_at
	`, input.CreatedBy, input.Name, input.Description, input.IsActive).Scan(
		&program.Id,
		&program.CreatedBy,
		&program.Name,
		&program.Description,
		&program.IsActive,
		&program.CreatedAt,
		&program.UpdatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("insert program: %w", err)
	}

	for _, day := range input.Days {
		var programDay ProgramDay
		err = tx.QueryRowContext(ctx, `
			INSERT INTO program_days (program_id, day_number, notes)
			VALUES ($1, $2, $3)
			RETURNING id, program_id, day_number, notes
		`, program.Id, day.DayNumber, day.Notes).Scan(
			&programDay.Id,
			&programDay.ProgramId,
			&programDay.DayNumber,
			&programDay.Notes,
		)
		if err != nil {
			return nil, fmt.Errorf("insert day %d: %w", day.DayNumber, err)
		}

		for _, ex := range day.Exercises {
			_, err = tx.ExecContext(ctx, `
				INSERT INTO program_day_exercises (day_id, exercise_id, sets_min, sets_max, reps_min, reps_max)
				VALUES ($1, $2, $3, $4, $5, $6)
			`, programDay.Id, ex.ExerciseID, ex.SetsMin, ex.SetsMax, ex.RepsMin, ex.RepsMax)
			if err != nil {
				return nil, fmt.Errorf("insert exercise %s for day %d: %w", ex.ExerciseID, day.DayNumber, err)
			}
		}
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("commit transaction: %w", err)
	}

	return &program, nil
}
