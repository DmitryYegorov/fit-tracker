package exercises

type Exercise struct {
	ID          string  `json:"id" db:"id"`
	Name        string  `json:"name" db:"name"`
	MuscleGroup string  `json:"muscleGroup" db:"muscle_group"`
	Equipment   string  `json:"equipment" db:"equipment"`
	Description string  `json:"description" db:"description"`
	CreatedBy   *string `json:"createdBy" db:"created_by"`
}
