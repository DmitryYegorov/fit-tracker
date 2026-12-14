package analytics

import (
	"context"
	"database/sql"
	"errors"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

func (r *Repository) GetUserStats(ctx context.Context, userID string) (*UserStats, error) {
	query := `SELECT total_workouts, total_volume FROM user_stats WHERE user_id = $1`
	var stats UserStats
	err := r.db.QueryRowContext(ctx, query, userID).Scan(&stats.TotalWorkouts, &stats.TotalVolume)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &UserStats{}, nil
		}
		return nil, err
	}
	return &stats, nil
}

func (r *Repository) GetRecentSets(ctx context.Context, userID string, limit int) ([]RecentSet, error) {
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

func (r *Repository) GetWorkoutHistory(ctx context.Context, userID string, limit int) ([]WorkoutHistoryItem, error) {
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

func (r *Repository) IncrementUserStats(ctx context.Context, userID string, volume float64, sets int) error {
	query := `
		INSERT INTO user_stats (user_id, total_workouts, total_volume, total_sets, updated_at)
		VALUES ($1, 1, $2, $3, now())
		ON CONFLICT (user_id) DO UPDATE SET
			total_workouts = user_stats.total_workouts + 1,
			total_volume = user_stats.total_volume + EXCLUDED.total_volume,
			total_sets = user_stats.total_sets + EXCLUDED.total_sets,
			updated_at = now()
	`
	_, err := r.db.ExecContext(ctx, query, userID, volume, sets)
	return err
}
