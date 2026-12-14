package workout

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"log/slog"

	handle_errors "fit-tracker/internal/errors"
	"fit-tracker/internal/events"
)

type Repository interface {
	GetActiveUserProgram(ctx context.Context, userID string) (*UserProgram, error)
	GetProgramDay(ctx context.Context, programID string, dayNumber int) (*ProgramDay, error)
	GetExercisesForDay(ctx context.Context, dayID string, userID string) ([]ExerciseInDay, error)
	CreateSession(ctx context.Context, userID, programID, programDayID string) (*Session, error)
	AddSet(ctx context.Context, set *Set) (*Set, error)
	UpdateUserProgramProgress(ctx context.Context, userID, programID string, dayNumber, sprint int) error
	GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error)
	ActivateUserProgram(ctx context.Context, userID, programID string) error
	GetSessionByID(ctx context.Context, sessionID string) (*Session, error)
	GetActiveSession(ctx context.Context, userID string) (*Session, error)
	DeleteSession(ctx context.Context, userID, sessionID string) error
	CountSetsInSession(ctx context.Context, sessionID string) (int, error)
	GetExercisePlanMaxSets(ctx context.Context, sessionID, exerciseID string, maxSets *int) error
	GetCompletedSetsForSession(ctx context.Context, sessionID string) (map[string][]SetDetails, error)
	FinishSessionWithOutbox(ctx context.Context, sessionID string, eventType string, payload []byte) error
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
		slog.ErrorContext(ctx, "failed to get active program", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get active program")
	}

	pd, err := s.repo.GetProgramDay(ctx, up.ProgramID, up.CurrentDayNumber)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, handle_errors.BadRequest("program day not found")
		}
		slog.ErrorContext(ctx, "failed to get program day", "err", err)
		return nil, handle_errors.InternalServerError("failed to get program day")
	}

	exercises, err := s.repo.GetExercisesForDay(ctx, pd.ID, userID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get exercises", "err", err)
		return nil, handle_errors.InternalServerError("failed to get exercises")
	}
	if len(exercises) == 0 {
		return nil, handle_errors.BadRequest("no exercises in this day")
	}

	session, err := s.repo.CreateSession(ctx, userID, up.ProgramID, pd.ID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to create session", "err", err)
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
		if errors.Is(err, sql.ErrNoRows) {
			return nil, handle_errors.NotFound("session not found")
		}
		return nil, handle_errors.InternalServerError("failed to get session")
	}
	if session.UserID != userID {
		return nil, handle_errors.Unauthorized("access denied")
	}
	if session.FinishedAt != nil {
		return nil, handle_errors.BadRequest("session already finished")
	}

	var maxSets int
	err = s.repo.GetExercisePlanMaxSets(ctx, sessionID, req.ExerciseID, &maxSets)
	if err == nil && maxSets > 0 && req.SetNumber > maxSets {
		return nil, handle_errors.BadRequest("maximum sets limit reached")
	}

	set := &Set{
		SessionID:       sessionID,
		ExerciseID:      req.ExerciseID,
		SetNumber:       req.SetNumber,
		Weight:          req.Weight,
		Reps:            req.Reps,
		RestTimeSeconds: req.RestTimeSeconds,
		Notes:           req.Notes,
	}

	result, err := s.repo.AddSet(ctx, set)
	if err != nil {
		slog.ErrorContext(ctx, "failed to add set", "err", err)
		return nil, handle_errors.InternalServerError("failed to add set")
	}
	return result, nil
}

func (s *Service) FinishSession(ctx context.Context, userID, sessionID string) error {
	session, err := s.repo.GetSessionByID(ctx, sessionID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return handle_errors.NotFound("session not found")
		}
		return handle_errors.InternalServerError("failed to get session")
	}
	if session.UserID != userID {
		return handle_errors.Unauthorized("access denied")
	}
	if session.FinishedAt != nil {
		return handle_errors.BadRequest("session already finished")
	}

	completedSets, err := s.repo.GetCompletedSetsForSession(ctx, sessionID)
	if err != nil {
		return handle_errors.InternalServerError("failed to get session summary")
	}

	var totalSets int
	var totalVolume float64
	for _, sets := range completedSets {
		for _, set := range sets {
			totalSets++
			if set.Weight != nil {
				totalVolume += *set.Weight * float64(set.Reps)
			}
		}
	}

	payload, err := json.Marshal(events.WorkoutFinishedPayload{
		UserID:    userID,
		SessionID: sessionID,
		Volume:    totalVolume,
		Sets:      totalSets,
	})
	if err != nil {
		return handle_errors.InternalServerError("failed to marshal event payload")
	}

	if err := s.repo.FinishSessionWithOutbox(ctx, sessionID, events.WorkoutFinished, payload); err != nil {
		slog.ErrorContext(ctx, "failed to finish session with outbox", "err", err)
		return handle_errors.InternalServerError("failed to finish session")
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

	if err := s.repo.UpdateUserProgramProgress(ctx, userID, up.ProgramID, nextDay, nextSprint); err != nil {
		slog.ErrorContext(ctx, "failed to update program progress", "err", err)
		return handle_errors.InternalServerError("failed to update progress")
	}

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

func (s *Service) GetActiveSession(ctx context.Context, userID string) (*Session, error) {
	session, err := s.repo.GetActiveSession(ctx, userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, handle_errors.InternalServerError("failed to get active session")
	}
	return session, nil
}

func (s *Service) GetSessionDetails(ctx context.Context, userID, sessionID string) (*StartSessionResponse, error) {
	session, err := s.repo.GetSessionByID(ctx, sessionID)
	if err != nil {
		return nil, handle_errors.NotFound("session not found")
	}
	if session.UserID != userID {
		return nil, handle_errors.Unauthorized("access denied")
	}
	if session.ProgramDayID == nil {
		return nil, handle_errors.BadRequest("invalid session")
	}

	exercises, err := s.repo.GetExercisesForDay(ctx, *session.ProgramDayID, userID)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to get exercises")
	}

	completedSetsMap, err := s.repo.GetCompletedSetsForSession(ctx, sessionID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get completed sets", "err", err)
	}

	for i := range exercises {
		if sets, ok := completedSetsMap[exercises[i].ExerciseID]; ok {
			exercises[i].CompletedSets = sets
		}
	}

	return &StartSessionResponse{
		SessionID:    session.ID,
		ProgramDayID: *session.ProgramDayID,
		DayNumber:    0,
		Exercises:    exercises,
	}, nil
}

func (s *Service) DeleteSession(ctx context.Context, userID, sessionID string) error {
	count, err := s.repo.CountSetsInSession(ctx, sessionID)
	if err != nil {
		return handle_errors.InternalServerError("failed to check session")
	}
	if count > 0 {
		return handle_errors.BadRequest("cannot cancel session with completed sets")
	}

	if err := s.repo.DeleteSession(ctx, userID, sessionID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return handle_errors.NotFound("session not found")
		}
		return handle_errors.InternalServerError("failed to delete session")
	}
	return nil
}
