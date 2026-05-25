package programs

import (
	"time"
)

type Program struct {
	Id          string       `json:"id" db:"id"`
	CreatedBy   string       `json:"created_by" db:"created_by"`
	Name        string       `json:"name" db:"name"`
	Description string       `json:"description" db:"description"`
	IsActive    bool         `json:"is_active" db:"is_active"`
	CreatedAt   time.Time    `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time    `json:"updated_at" db:"updated_at"`
	Days        []ProgramDay `json:"days" db:"-"`
}

type ProgramDay struct {
	Id        string               `json:"id" db:"id"`
	ProgramId string               `json:"program_id" db:"program_id"`
	DayNumber uint                 `json:"day_number" db:"day_number"`
	Notes     string               `json:"notes" db:"notes"`
	Exercises []ProgramDayExercise `json:"exercises" db:"-"`
}

type Exercise struct {
	Id          string `json:"id" db:"id"`
	Name        string `json:"name" db:"name"`
	Description string `json:"description" db:"description"`
	CreatedBy   string `json:"created_by" db:"created_by"`
	MuscleGroup string `json:"muscle_group" db:"muscle_group"`
	Equipment   string `json:"equipment" db:"equipment"`
}

type ProgramDayExercise struct {
	Id         string `json:"id" db:"id"`
	DayId      string `json:"day_id" db:"day_id"`
	ExerciseId string `json:"exercise_id" db:"exercise_id"`
	SetsMin    int    `json:"sets_min" db:"sets_min"`
	SetsMax    *int   `json:"sets_max" db:"sets_max"`
	RepsMin    int    `json:"reps_min" db:"reps_min"`
	RepsMax    *int   `json:"reps_max" db:"reps_max"`
}
