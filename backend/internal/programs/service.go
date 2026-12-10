package programs

import (
	"context"
	"errors"
	handle_errors "fit-tracker/internal/errors"
	"log/slog"
)

type ProgramRepositoryInterface interface {
	CreateProgram(ctx context.Context, input createProgramRecord) (*Program, error)
	GetProgramDetailsById(ctx context.Context, programId string) (*Program, error)
	GetUserPrograms(ctx context.Context, userId string) ([]Program, error)
	AddUserProgram(ctx context.Context, userID, programID string, isActive bool) error
	HasActiveProgram(ctx context.Context, userID string) (bool, error)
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

	program, err := s.repo.CreateProgram(ctx, record)
	if err != nil {
		slog.ErrorContext(ctx, "failed to create program", "err", err)
		return nil, handle_errors.BadRequest("failed to create program: " + err.Error())
	}

	hasActive, err := s.repo.HasActiveProgram(ctx, in.CreatedBy)
	if err != nil {
		slog.ErrorContext(ctx, "failed to check active program", "err", err)
		hasActive = false
	}

	shouldBeActive := !hasActive

	if err := s.repo.AddUserProgram(ctx, in.CreatedBy, program.Id, shouldBeActive); err != nil {
		slog.ErrorContext(ctx, "failed to assign program to user", "err", err, "program_id", program.Id)
		return nil, handle_errors.BadRequest("failed to assign program to user: " + err.Error())
	}

	return program, nil
}

func (s *programService) GetProgramDetailsById(ctx context.Context, programId string) (*Program, error) {
	record, err := s.repo.GetProgramDetailsById(ctx, programId)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get program details", "error", err)
		if errors.Is(err, handle_errors.ErrProgramNotFound) {
			return nil, handle_errors.NotFound("program not found")
		}
		return nil, handle_errors.InternalServerError("failed to get program")
	}

	return record, nil
}

func (s *programService) GetUserPrograms(ctx context.Context, userId string) ([]Program, error) {
	records, err := s.repo.GetUserPrograms(ctx, userId)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get user programs", "err", err, "user_id", userId)
		return nil, handle_errors.InternalServerError("failed to get programs")
	}

	return records, nil
}
