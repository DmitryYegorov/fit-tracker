package programs

import (
	"fit-tracker/internal/exercises"
	"time"
)

type Program struct {
	Id          string       `json:"id" db:"id"`
	CreatedBy   string       `json:"created_by" db:"created_by"`
	Name        string       `json:"name" db:"name"`
	Description string       `json:"description" db:"description"`
	IsActive    bool         `json:"isActive" db:"is_active"`
	CreatedAt   time.Time    `json:"createdAt" db:"created_at"`
	UpdatedAt   time.Time    `json:"updatedAt" db:"updated_at"`
	Days        []ProgramDay `json:"days" db:"-"`
}

type ProgramDay struct {
	Id        string               `json:"id" db:"id"`
	ProgramId string               `json:"programId" db:"program_id"`
	DayNumber uint                 `json:"dayNumber" db:"day_number"`
	Notes     string               `json:"notes" db:"notes"`
	Exercises []exercises.Exercise `json:"exercises" db:"-"`
}

type ProgramDayExercise struct {
	Id         string `json:"id" db:"id"`
	DayId      string `json:"dayId" db:"day_id"`
	ExerciseId string `json:"exerciseId" db:"exercise_id"`
	SetsMin    int    `json:"setsMin" db:"sets_min"`
	SetsMax    *int   `json:"setsMax" db:"sets_max"`
	RepsMin    int    `json:"repsMin" db:"reps_min"`
	RepsMax    *int   `json:"repsMax" db:"reps_max"`
}
