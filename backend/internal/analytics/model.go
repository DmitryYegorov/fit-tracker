package analytics

import "time"

type UserStats struct {
	TotalWorkouts int     `json:"total_workouts"`
	StreakDays    int     `json:"streak_days"`
	TotalVolume   float64 `json:"total_volume"`
}

type RecentSet struct {
	ExerciseName string   `json:"exercise_name"`
	SetsCount    int      `json:"sets_count"`
	Reps         int      `json:"reps"`
	Weight       *float64 `json:"weight"`
}

type WorkoutHistoryItem struct {
	SessionID      string    `json:"session_id"`
	ProgramName    string    `json:"program_name"`
	StartedAt      time.Time `json:"started_at"`
	FinishedAt     time.Time `json:"finished_at"`
	ExercisesCount int       `json:"exercises_count"`
	TotalSets      int       `json:"total_sets"`
	TotalVolume    float64   `json:"total_volume"`
}
