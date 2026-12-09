package workout

import (
	"context"
	"database/sql"
	"errors"

	handle_errors "fit-tracker/internal/errors"
)

type Repository interface {
	GetActiveUserProgram(ctx context.Context, userID string) (*UserProgram, error)
	GetProgramDay(ctx context.Context, programID string, dayNumber int) (*ProgramDay, error)
	GetExercisesForDay(ctx context.Context, dayID string) ([]ExerciseInDay, error)
	CreateSession(ctx context.Context, userID, programID, programDayID string) (*Session, error)
	AddSet(ctx context.Context, set *Set) (*Set, error)
	FinishSession(ctx context.Context, sessionID string) error
	UpdateUserProgramProgress(ctx context.Context, userID, programID string, dayNumber, sprint int) error
	GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error)
	ActivateUserProgram(ctx context.Context, userID, programID string) error
	GetSessionByID(ctx context.Context, sessionID string) (*Session, error)
}

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) StartSession(ctx context.Context, userID string) (*StartSessionResponse, error) {
	up, err := s.repo.GetActiveUserProgram(ctx, userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, handle_errors.BadRequest("no active program")
		}
		return nil, handle_errors.InternalServerError("failed to get active program")
	}

	pd, err := s.repo.GetProgramDay(ctx, up.ProgramID, up.CurrentDayNumber)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to get program day")
	}

	exercises, err := s.repo.GetExercisesForDay(ctx, pd.ID)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to get exercises")
	}

	session, err := s.repo.CreateSession(ctx, userID, up.ProgramID, pd.ID)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to create session")
	}

	return &StartSessionResponse{
		SessionID:    session.ID,
		ProgramDayID: pd.ID,
		DayNumber:    pd.DayNumber,
		Exercises:    exercises,
	}, nil
}

func (s *Service) AddSet(ctx context.Context, userID, sessionID string, req AddSetRequest) (*Set, error) {
	session, err := s.repo.GetSessionByID(ctx, sessionID)
	if err != nil {
		return nil, handle_errors.NotFound("session not found")
	}
	if session.UserID != userID {
		return nil, handle_errors.Unauthorized("access denied")
	}
	if session.FinishedAt != nil {
		return nil, handle_errors.BadRequest("session already finished")
	}

	set := &Set{
		SessionID:       sessionID,
		ExerciseID:      req.ExerciseID,
		SetNumber:       req.SetNumber,
		Weight:          req.Weight,
		Reps:            req.Reps,
		RestTimeSeconds: req.RestTimeSeconds,
	}

	result, err := s.repo.AddSet(ctx, set)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to add set")
	}
	return result, nil
}

func (s *Service) FinishSession(ctx context.Context, userID, sessionID string) error {
	session, err := s.repo.GetSessionByID(ctx, sessionID)
	if err != nil {
		return handle_errors.NotFound("session not found")
	}
	if session.UserID != userID {
		return handle_errors.Unauthorized("access denied")
	}
	if session.FinishedAt != nil {
		return handle_errors.BadRequest("session already finished")
	}

	if err := s.repo.FinishSession(ctx, sessionID); err != nil {
		return handle_errors.InternalServerError("failed to finish session")
	}

	if session.ProgramID == nil || session.ProgramDayID == nil {
		return nil
	}

	up, err := s.repo.GetActiveUserProgram(ctx, userID)
	if err != nil {
		return nil
	}

	nextDay := up.CurrentDayNumber + 1
	nextSprint := up.CurrentSprint

	if nextDay > up.TotalDays {
		nextDay = 1
		nextSprint++
	}

	if nextSprint > up.TotalSprints {
		nextSprint = up.TotalSprints
		nextDay = up.TotalDays
	}

	_ = s.repo.UpdateUserProgramProgress(ctx, userID, up.ProgramID, nextDay, nextSprint)
	return nil
}

func (s *Service) GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error) {
	programs, err := s.repo.GetUserPrograms(ctx, userID)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to get programs")
	}
	return programs, nil
}

func (s *Service) ActivateProgram(ctx context.Context, userID, programID string) error {
	if err := s.repo.ActivateUserProgram(ctx, userID, programID); err != nil {
		return handle_errors.InternalServerError("failed to activate program")
	}
	return nil
}
