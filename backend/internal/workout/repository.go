package workout

import (
	"context"
	"database/sql"
	"fmt"
)

type PostgresRepository struct {
	db *sql.DB
}

func NewPostgresRepository(db *sql.DB) *PostgresRepository {
	return &PostgresRepository{db: db}
}

func (r *PostgresRepository) GetActiveUserProgram(ctx context.Context, userID string) (*UserProgram, error) {
	query := `
		SELECT up.program_id, p.name, up.is_active, p.total_sprints, 
		       up.current_sprint, up.current_day_number,
		       (SELECT COUNT(*) FROM program_days pd WHERE pd.program_id = p.id) AS total_days
		FROM user_programs up
		JOIN programs p ON p.id = up.program_id
		WHERE up.user_id = $1 AND up.is_active = true
		LIMIT 1
	`
	var up UserProgram
	err := r.db.QueryRowContext(ctx, query, userID).Scan(
		&up.ProgramID, &up.Name, &up.IsActive, &up.TotalSprints,
		&up.CurrentSprint, &up.CurrentDayNumber, &up.TotalDays,
	)
	if err != nil {
		return nil, err
	}
	return &up, nil
}

func (r *PostgresRepository) GetProgramDay(ctx context.Context, programID string, dayNumber int) (*ProgramDay, error) {
	query := `SELECT id, program_id, day_number FROM program_days WHERE program_id = $1 AND day_number = $2`
	var pd ProgramDay
	err := r.db.QueryRowContext(ctx, query, programID, dayNumber).Scan(&pd.ID, &pd.ProgramID, &pd.DayNumber)
	if err != nil {
		return nil, err
	}
	return &pd, nil
}

func (r *PostgresRepository) GetExercisesForDay(ctx context.Context, dayID string, userID string) ([]ExerciseInDay, error) {
	query := `
		SELECT 
			e.id, e.name, e.muscle_group, 
			pde.sets_min, pde.sets_max, pde.reps_min, pde.reps_max,
			COALESCE((
				SELECT ws.notes 
				FROM workout_sets ws
				JOIN workout_sessions s ON s.id = ws.session_id
				WHERE ws.exercise_id = e.id 
				  AND ws.notes != '' 
				  AND s.user_id = $2
				ORDER BY ws.completed_at DESC 
				LIMIT 1
			), '') as last_note
		FROM program_day_exercises pde
		JOIN exercises e ON e.id = pde.exercise_id
		WHERE pde.day_id = $1
		ORDER BY pde.id
	`
	rows, err := r.db.QueryContext(ctx, query, dayID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	exercises := []ExerciseInDay{}
	for rows.Next() {
		var ex ExerciseInDay
		if err := rows.Scan(
			&ex.ExerciseID,
			&ex.Name,
			&ex.MuscleGroup,
			&ex.SetsMin,
			&ex.SetsMax,
			&ex.RepsMin,
			&ex.RepsMax,
			&ex.LastNotes,
		); err != nil {
			return nil, err
		}
		exercises = append(exercises, ex)
	}
	return exercises, rows.Err()
}

func (r *PostgresRepository) CreateSession(ctx context.Context, userID, programID, programDayID string) (*Session, error) {
	query := `
		INSERT INTO workout_sessions (user_id, program_id, program_day_id)
		VALUES ($1, $2, $3)
		RETURNING id, user_id, program_id, program_day_id, started_at, finished_at
	`
	var s Session
	err := r.db.QueryRowContext(ctx, query, userID, programID, programDayID).Scan(
		&s.ID, &s.UserID, &s.ProgramID, &s.ProgramDayID, &s.StartedAt, &s.FinishedAt,
	)
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *PostgresRepository) AddSet(ctx context.Context, set *Set) (*Set, error) {
	query := `
		INSERT INTO workout_sets (session_id, exercise_id, set_number, weight, reps, rest_time_seconds, notes)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, completed_at
	`
	err := r.db.QueryRowContext(ctx, query,
		set.SessionID, set.ExerciseID, set.SetNumber, set.Weight, set.Reps, set.RestTimeSeconds, set.Notes,
	).Scan(&set.ID, &set.CompletedAt)
	if err != nil {
		return nil, err
	}
	return set, nil
}

func (r *PostgresRepository) FinishSession(ctx context.Context, sessionID string) error {
	query := `UPDATE workout_sessions SET finished_at = now() WHERE id = $1 AND finished_at IS NULL`
	res, err := r.db.ExecContext(ctx, query, sessionID)
	if err != nil {
		return err
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		return fmt.Errorf("session not found or already finished")
	}
	return nil
}

func (r *PostgresRepository) UpdateUserProgramProgress(ctx context.Context, userID, programID string, dayNumber, sprint int) error {
	query := `UPDATE user_programs SET current_day_number = $1, current_sprint = $2 WHERE user_id = $3 AND program_id = $4`
	_, err := r.db.ExecContext(ctx, query, dayNumber, sprint, userID, programID)
	return err
}

func (r *PostgresRepository) GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error) {
	query := `
		SELECT up.program_id, p.name, up.is_active, p.total_sprints,
		       up.current_sprint, up.current_day_number,
		       (SELECT COUNT(*) FROM program_days pd WHERE pd.program_id = p.id) AS total_days
		FROM user_programs up
		JOIN programs p ON p.id = up.program_id
		WHERE up.user_id = $1
		ORDER BY up.is_active DESC, p.name
	`
	rows, err := r.db.QueryContext(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	programs := []UserProgram{}
	for rows.Next() {
		var up UserProgram
		if err := rows.Scan(&up.ProgramID, &up.Name, &up.IsActive, &up.TotalSprints,
			&up.CurrentSprint, &up.CurrentDayNumber, &up.TotalDays); err != nil {
			return nil, err
		}
		programs = append(programs, up)
	}
	return programs, rows.Err()
}

func (r *PostgresRepository) ActivateUserProgram(ctx context.Context, userID, programID string) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	_, err = tx.ExecContext(ctx, `UPDATE user_programs SET is_active = false WHERE user_id = $1`, userID)
	if err != nil {
		return err
	}

	_, err = tx.ExecContext(ctx, `UPDATE user_programs SET is_active = true WHERE user_id = $1 AND program_id = $2`, userID, programID)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (r *PostgresRepository) GetSessionByID(ctx context.Context, sessionID string) (*Session, error) {
	query := `SELECT id, user_id, program_id, program_day_id, started_at, finished_at FROM workout_sessions WHERE id = $1`
	var s Session
	err := r.db.QueryRowContext(ctx, query, sessionID).Scan(
		&s.ID, &s.UserID, &s.ProgramID, &s.ProgramDayID, &s.StartedAt, &s.FinishedAt,
	)
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *PostgresRepository) GetActiveSession(ctx context.Context, userID string) (*Session, error) {
	query := `
		SELECT id, user_id, program_id, program_day_id, started_at, finished_at 
		FROM workout_sessions 
		WHERE user_id = $1 AND finished_at IS NULL 
		ORDER BY started_at DESC
		LIMIT 1
	`
	var s Session
	err := r.db.QueryRowContext(ctx, query, userID).Scan(
		&s.ID, &s.UserID, &s.ProgramID, &s.ProgramDayID, &s.StartedAt, &s.FinishedAt,
	)
	if err != nil {
		return nil, err
	}
	return &s, nil
}

func (r *PostgresRepository) GetRecentSets(ctx context.Context, userID string, limit int) ([]RecentSet, error) {
	query := `
		WITH RecentExercises AS (
			SELECT DISTINCT ON (ws.exercise_id, ws.weight) 
				ws.exercise_id, ws.weight, ws.reps, ws.completed_at
			FROM workout_sets ws
			JOIN workout_sessions s ON s.id = ws.session_id
			WHERE s.user_id = $1 AND s.finished_at IS NOT NULL
			ORDER BY ws.exercise_id, ws.weight, ws.completed_at DESC
		)
		SELECT 
			e.name, 
			COUNT(ws.id) as sets_count,
			re.reps,
			re.weight
		FROM RecentExercises re
		JOIN exercises e ON e.id = re.exercise_id
		JOIN workout_sets ws ON ws.exercise_id = re.exercise_id AND ws.weight = re.weight
		JOIN workout_sessions s ON s.id = ws.session_id
		WHERE s.user_id = $1 AND s.finished_at IS NOT NULL
		GROUP BY e.name, re.reps, re.weight, re.completed_at
		ORDER BY re.completed_at DESC
		LIMIT $2
	`
	rows, err := r.db.QueryContext(ctx, query, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	sets := []RecentSet{}
	for rows.Next() {
		var s RecentSet
		if err := rows.Scan(&s.ExerciseName, &s.SetsCount, &s.Reps, &s.Weight); err != nil {
			return nil, err
		}
		sets = append(sets, s)
	}
	return sets, rows.Err()
}

func (r *PostgresRepository) GetUserStats(ctx context.Context, userID string) (*UserStats, error) {
	var stats UserStats

	query := `
		SELECT 
			COUNT(DISTINCT s.id) as total_workouts,
			COALESCE(SUM(ws.weight * ws.reps), 0) as total_volume
		FROM workout_sessions s
		LEFT JOIN workout_sets ws ON ws.session_id = s.id
		WHERE s.user_id = $1 AND s.finished_at IS NOT NULL
	`
	err := r.db.QueryRowContext(ctx, query, userID).Scan(&stats.TotalWorkouts, &stats.TotalVolume)
	if err != nil {
		return nil, err
	}

	stats.StreakDays = 0

	return &stats, nil
}

func (r *PostgresRepository) DeleteSession(ctx context.Context, userID, sessionID string) error {
	query := `DELETE FROM workout_sessions WHERE id = $1 AND user_id = $2`
	res, err := r.db.ExecContext(ctx, query, sessionID, userID)
	if err != nil {
		return err
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (r *PostgresRepository) CountSetsInSession(ctx context.Context, sessionID string) (int, error) {
	query := `SELECT COUNT(*) FROM workout_sets WHERE session_id = $1`
	var count int
	err := r.db.QueryRowContext(ctx, query, sessionID).Scan(&count)
	return count, err
}

func (r *PostgresRepository) GetExercisePlanMaxSets(ctx context.Context, sessionID, exerciseID string, maxSets *int) error {
	query := `
		SELECT pde.sets_max
		FROM workout_sessions ws
		JOIN program_day_exercises pde ON pde.day_id = ws.program_day_id
		WHERE ws.id = $1 AND pde.exercise_id = $2
		LIMIT 1
	`
	return r.db.QueryRowContext(ctx, query, sessionID, exerciseID).Scan(maxSets)
}

func (r *PostgresRepository) GetCompletedSetsForSession(ctx context.Context, sessionID string) (map[string][]SetDetails, error) {
	query := `
		SELECT exercise_id, set_number, weight, reps
		FROM workout_sets
		WHERE session_id = $1
		ORDER BY set_number ASC
	`
	rows, err := r.db.QueryContext(ctx, query, sessionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := make(map[string][]SetDetails)
	for rows.Next() {
		var exID string
		var set SetDetails
		if err := rows.Scan(&exID, &set.SetNumber, &set.Weight, &set.Reps); err != nil {
			return nil, err
		}
		result[exID] = append(result[exID], set)
	}
	return result, rows.Err()
}

func (r *PostgresRepository) GetWorkoutHistory(ctx context.Context, userID string, limit int) ([]WorkoutHistoryItem, error) {
	query := `
		SELECT 
			ws.id,
			COALESCE(p.name, 'Свободная тренировка') as program_name,
			ws.started_at,
			ws.finished_at,
			COUNT(DISTINCT wset.exercise_id) as exercises_count,
			COUNT(wset.id) as total_sets,
			COALESCE(SUM(wset.weight * wset.reps), 0) as total_volume
		FROM workout_sessions ws
		LEFT JOIN programs p ON p.id = ws.program_id
		LEFT JOIN workout_sets wset ON wset.session_id = ws.id
		WHERE ws.user_id = $1 AND ws.finished_at IS NOT NULL
		GROUP BY ws.id, p.name, ws.started_at, ws.finished_at
		ORDER BY ws.finished_at DESC
		LIMIT $2
	`
	rows, err := r.db.QueryContext(ctx, query, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	history := []WorkoutHistoryItem{}
	for rows.Next() {
		var h WorkoutHistoryItem
		if err := rows.Scan(
			&h.SessionID, &h.ProgramName, &h.StartedAt, &h.FinishedAt,
			&h.ExercisesCount, &h.TotalSets, &h.TotalVolume,
		); err != nil {
			return nil, err
		}
		history = append(history, h)
	}
	return history, rows.Err()
}
