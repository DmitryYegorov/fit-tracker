package workout

import "time"

type UserProgram struct {
	ProgramID        string `json:"program_id"`
	Name             string `json:"name"`
	IsActive         bool   `json:"is_active"`
	TotalSprints     int    `json:"total_sprints"`
	CurrentSprint    int    `json:"current_sprint"`
	CurrentDayNumber int    `json:"current_day_number"`
	TotalDays        int    `json:"total_days"`
}

type ProgramDay struct {
	ID        string
	ProgramID string
	DayNumber int
}

type ExerciseInDay struct {
	ExerciseID  string  `json:"exercise_id"`
	Name        string  `json:"name"`
	MuscleGroup *string `json:"muscle_group"`
	SetsMin     int     `json:"sets_min"`
	SetsMax     *int    `json:"sets_max"`
	RepsMin     int     `json:"reps_min"`
	RepsMax     *int    `json:"reps_max"`
}

type Session struct {
	ID           string
	UserID       string
	ProgramID    *string
	ProgramDayID *string
	StartedAt    time.Time
	FinishedAt   *time.Time
}

type Set struct {
	ID              string
	SessionID       string
	ExerciseID      string
	SetNumber       int
	Weight          *float64
	Reps            int
	RestTimeSeconds int
	CompletedAt     time.Time
}

type StartSessionResponse struct {
	SessionID    string          `json:"session_id"`
	ProgramDayID string          `json:"program_day_id"`
	DayNumber    int             `json:"day_number"`
	Exercises    []ExerciseInDay `json:"exercises"`
}

type AddSetRequest struct {
	ExerciseID      string   `json:"exercise_id" binding:"required"`
	SetNumber       int      `json:"set_number" binding:"required"`
	Weight          *float64 `json:"weight"`
	Reps            int      `json:"reps" binding:"required"`
	RestTimeSeconds int      `json:"rest_time_seconds"`
}

type RecentSet struct {
	ExerciseName string   `json:"exercise_name"`
	SetsCount    int      `json:"sets_count"`
	Reps         int      `json:"reps"`
	Weight       *float64 `json:"weight"`
}

type UserStats struct {
	TotalWorkouts int     `json:"total_workouts"`
	StreakDays    int     `json:"streak_days"`
	TotalVolume   float64 `json:"total_volume"`
}
