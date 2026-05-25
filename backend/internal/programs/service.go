package programs

import "context"

type ProgramRepositoryInterface interface {
	CreateProgram(ctx context.Context, input createProgramRecord) (*Program, error)
}

type programService struct {
	repo ProgramRepositoryInterface
}

func NewProgramService(repo ProgramRepositoryInterface) *programService {
	return &programService{repo: repo}
}

type createProgramInput struct {
	CreatedBy   string
	Name        string
	Description string
	IsActive    bool
	Days        []createDayInput
}

type createDayInput struct {
	DayNumber uint
	Notes     string
	Exercises []createDayExerciseInput
}

type createDayExerciseInput struct {
	ExerciseID string
	SetsMin    int
	SetsMax    *int
	RepsMin    int
	RepsMax    *int
}

func (s *programService) CreateProgram(ctx context.Context, in createProgramInput) (*Program, error) {
	record := createProgramRecord{
		CreatedBy:   in.CreatedBy,
		Name:        in.Name,
		Description: in.Description,
		IsActive:    in.IsActive,
	}

	for _, day := range in.Days {
		dayRecord := createDayRecord{
			DayNumber: day.DayNumber,
			Notes:     day.Notes,
		}
		for _, ex := range day.Exercises {
			dayRecord.Exercises = append(dayRecord.Exercises, createDayExerciseRecord{
				ExerciseID: ex.ExerciseID,
				SetsMin:    ex.SetsMin,
				SetsMax:    ex.SetsMax,
				RepsMin:    ex.RepsMin,
				RepsMax:    ex.RepsMax,
			})
		}
		record.Days = append(record.Days, dayRecord)
	}

	return s.repo.CreateProgram(ctx, record)
}
