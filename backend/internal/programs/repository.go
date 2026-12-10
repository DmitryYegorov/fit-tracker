package programs

import (
	"context"
	"database/sql"
	handle_errors "fit-tracker/internal/errors"
	"fit-tracker/internal/exercises"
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

func (r *programsRepository) GetUserPrograms(ctx context.Context, userId string) ([]Program, error) {
	rows, err := r.db.QueryContext(ctx, `
		SELECT id, created_by, name, description, is_active, created_at, updated_at
		FROM programs
		WHERE created_by = $1
	`, userId)
	if err != nil {
		return nil, fmt.Errorf("query programs: %w", err)
	}
	defer rows.Close()

	var programs []Program
	for rows.Next() {
		var p Program
		if err := rows.Scan(
			&p.Id,
			&p.CreatedBy,
			&p.Name,
			&p.Description,
			&p.IsActive,
			&p.CreatedAt,
			&p.UpdatedAt,
		); err != nil {
			return nil, fmt.Errorf("scan program: %w", err)
		}
		programs = append(programs, p)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate programs: %w", err)
	}

	return programs, nil
}

func (r *programsRepository) GetProgramDetailsById(ctx context.Context, programId string) (*Program, error) {
	rows, err := r.db.QueryContext(ctx, `
			SELECT
				p.id,
				p.name,
				p.description,
				p.is_active,
				p.created_at,
				p.updated_at,

				pd.id AS day_id,
				pd.day_number as day_number,
				pd.notes as day_notes,

				e.id AS exercise_id,
				e.name AS exercise_name,
				e.description AS exercise_description,
				e.muscle_group as exercise_muscle_group,
				e.equipment AS exercise_equipment,
				
				pde.sets_min AS exercise_sets_min,
				pde.sets_max AS exercise_set_max,
				pde.reps_min AS exercise_reps_min,
				pde.reps_max AS exercise_reps_max

			FROM programs p
			LEFT JOIN program_days pd ON pd.program_id = p.id
			LEFT JOIN program_day_exercises pde ON pde.day_id = pd.id
			LEFT JOIN exercises e ON e.id = pde.exercise_id
			WHERE
				p.id = $1
			ORDER BY pd.day_number, pde.id
	`, programId)
	if err != nil {
		return nil, fmt.Errorf("get program: %w", err)
	}
	defer rows.Close()

	var program *Program
	daysMap := make(map[string]*ProgramDay)
	for rows.Next() {
		var (
			p         Program
			dayID     *string
			dayNumber *uint
			dayNotes  *string
			setsMin   *int
			setsMax   *int
			repsMin   *int
			repsMax   *int
			ex        exercises.Exercise
			exID      *string
			exName    *string
			exMuscle  *string
			exDesc    *string
			exEquip   *string
		)

		if err := rows.Scan(
			// program
			&p.Id,
			&p.Name,
			&p.Description,
			&p.IsActive,
			&p.CreatedAt,
			&p.UpdatedAt,
			// day
			&dayID,
			&dayNumber,
			&dayNotes,
			// exercise
			&exID,
			&exName,
			&exDesc,
			&exMuscle,
			&exEquip,
			// program_day_exercises
			&setsMin,
			&setsMax,
			&repsMin,
			&repsMax,
		); err != nil {
			return nil, fmt.Errorf("scan row: %w", err)
		}

		if program == nil {
			program = &p
		}

		if dayID == nil {
			continue
		}

		if _, ok := daysMap[*dayID]; !ok {
			daysMap[*dayID] = &ProgramDay{
				Id:        *dayID,
				DayNumber: *dayNumber,
				Notes: func() string {
					if dayNotes != nil {
						return *dayNotes
					}
					return ""
				}(),
			}
		}

		if exID == nil {
			continue
		}

		ex = exercises.Exercise{
			ID:          *exID,
			Name:        *exName,
			MuscleGroup: *exMuscle,
			Description: *exDesc,
			Equipment:   *exEquip,
		}
		daysMap[*dayID].Exercises = append(daysMap[*dayID].Exercises, ex)
	}
	if err == sql.ErrNoRows {
		return nil, handle_errors.ErrProgramNotFound
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate rows: %w", err)
	}

	for _, day := range daysMap {
		program.Days = append(program.Days, *day)
	}

	return program, nil

}

func (r *programsRepository) AddUserProgram(ctx context.Context, userID, programID string, isActive bool) error {
	query := `
		INSERT INTO user_programs (user_id, program_id, is_active, current_sprint, current_day_number)
		VALUES ($1, $2, $3, 1, 1)
		ON CONFLICT (user_id, program_id) DO NOTHING
	`
	_, err := r.db.ExecContext(ctx, query, userID, programID, isActive)
	return err
}

func (r *programsRepository) HasActiveProgram(ctx context.Context, userID string) (bool, error) {
	query := `SELECT EXISTS(SELECT 1 FROM user_programs WHERE user_id = $1 AND is_active = true)`
	var exists bool
	err := r.db.QueryRowContext(ctx, query, userID).Scan(&exists)
	if err != nil {
		return false, err
	}
	return exists, nil
}
