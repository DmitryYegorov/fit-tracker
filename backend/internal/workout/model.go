package workout

import "time"

type UserProgram struct {
	ProgramID        string
	Name             string
	IsActive         bool
	TotalSprints     int
	CurrentSprint    int
	CurrentDayNumber int
	TotalDays        int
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
