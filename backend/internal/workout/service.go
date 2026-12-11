package workout

import (
	"context"
	"database/sql"
	"errors"
	"log/slog"

	handle_errors "fit-tracker/internal/errors"
)

type Repository interface {
	GetActiveUserProgram(ctx context.Context, userID string) (*UserProgram, error)
	GetProgramDay(ctx context.Context, programID string, dayNumber int) (*ProgramDay, error)
	GetExercisesForDay(ctx context.Context, dayID string, userID string) ([]ExerciseInDay, error)
	CreateSession(ctx context.Context, userID, programID, programDayID string) (*Session, error)
	AddSet(ctx context.Context, set *Set) (*Set, error)
	FinishSession(ctx context.Context, sessionID string) error
	UpdateUserProgramProgress(ctx context.Context, userID, programID string, dayNumber, sprint int) error
	GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error)
	ActivateUserProgram(ctx context.Context, userID, programID string) error
	GetSessionByID(ctx context.Context, sessionID string) (*Session, error)
	GetActiveSession(ctx context.Context, userID string) (*Session, error)
	GetRecentSets(ctx context.Context, userID string, limit int) ([]RecentSet, error)
	GetUserStats(ctx context.Context, userID string) (*UserStats, error)
	DeleteSession(ctx context.Context, userID, sessionID string) error
	CountSetsInSession(ctx context.Context, sessionID string) (int, error)
	GetExercisePlanMaxSets(ctx context.Context, sessionID, exerciseID string, maxSets *int) error
	GetCompletedSetsForSession(ctx context.Context, sessionID string) (map[string][]SetDetails, error)
	GetWorkoutHistory(ctx context.Context, userID string, limit int) ([]WorkoutHistoryItem, error)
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
			slog.WarnContext(ctx, "program day not found", "program_id", up.ProgramID, "day_number", up.CurrentDayNumber)
			return nil, handle_errors.BadRequest("program day not found")
		}
		slog.ErrorContext(ctx, "failed to get program day", "err", err, "program_id", up.ProgramID, "day_number", up.CurrentDayNumber)
		return nil, handle_errors.InternalServerError("failed to get program day")
	}

	exercises, err := s.repo.GetExercisesForDay(ctx, pd.ID, userID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get exercises", "err", err, "day_id", pd.ID)
		return nil, handle_errors.InternalServerError("failed to get exercises")
	}
	if len(exercises) == 0 {
		slog.WarnContext(ctx, "no exercises in program day", "day_id", pd.ID)
		return nil, handle_errors.BadRequest("no exercises in this day")
	}

	session, err := s.repo.CreateSession(ctx, userID, up.ProgramID, pd.ID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to create session", "err", err, "user_id", userID)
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
		slog.ErrorContext(ctx, "failed to get session", "err", err, "session_id", sessionID)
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
		slog.ErrorContext(ctx, "failed to add set", "err", err, "session_id", sessionID)
		return nil, handle_errors.InternalServerError("failed to add set")
	}
	return result, nil
}

func (s *Service) FinishSession(ctx context.Context, userID, sessionID string) error {
	slog.InfoContext(ctx, "starting FinishSession", "user_id", userID, "session_id", sessionID)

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
		slog.WarnContext(ctx, "session already finished", "session_id", sessionID)
		return handle_errors.BadRequest("session already finished")
	}

	if err := s.repo.FinishSession(ctx, sessionID); err != nil {
		slog.ErrorContext(ctx, "failed to mark session as finished", "err", err, "session_id", sessionID)
		return handle_errors.InternalServerError("failed to finish session")
	}
	slog.InfoContext(ctx, "session marked as finished in DB", "session_id", sessionID)

	up, err := s.repo.GetActiveUserProgram(ctx, userID)
	if err != nil {
		slog.WarnContext(ctx, "failed to get active program after finish, progress not updated", "err", err, "user_id", userID)
		return nil
	}
	slog.InfoContext(ctx, "fetched active program", "program_id", up.ProgramID, "current_day", up.CurrentDayNumber, "total_days", up.TotalDays, "current_sprint", up.CurrentSprint, "total_sprints", up.TotalSprints)

	nextDay := up.CurrentDayNumber + 1
	nextSprint := up.CurrentSprint

	if nextDay > up.TotalDays {
		slog.InfoContext(ctx, "last day of sprint reached, moving to next sprint", "next_day_before_reset", nextDay, "total_days", up.TotalDays)
		nextDay = 1
		nextSprint++
	}

	if nextSprint > up.TotalSprints {
		slog.InfoContext(ctx, "last sprint reached, capping progress", "next_sprint_before_cap", nextSprint, "total_sprints", up.TotalSprints)
		nextSprint = up.TotalSprints
		nextDay = up.TotalDays
	}

	slog.InfoContext(ctx, "calculated next progress", "next_day", nextDay, "next_sprint", nextSprint)

	if err := s.repo.UpdateUserProgramProgress(ctx, userID, up.ProgramID, nextDay, nextSprint); err != nil {
		slog.ErrorContext(ctx, "failed to update program progress", "err", err, "user_id", userID, "program_id", up.ProgramID)
		return handle_errors.InternalServerError("failed to update progress")
	}
	slog.InfoContext(ctx, "program progress updated successfully", "user_id", userID, "program_id", up.ProgramID, "next_day", nextDay, "next_sprint", nextSprint)

	return nil
}

func (s *Service) GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error) {
	programs, err := s.repo.GetUserPrograms(ctx, userID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get user programs", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get programs")
	}
	return programs, nil
}

func (s *Service) ActivateProgram(ctx context.Context, userID, programID string) error {
	if err := s.repo.ActivateUserProgram(ctx, userID, programID); err != nil {
		slog.ErrorContext(ctx, "failed to activate program", "err", err, "user_id", userID, "program_id", programID)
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
		slog.ErrorContext(ctx, "failed to get active session", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get active session")
	}
	return session, nil
}

func (s *Service) GetRecentSets(ctx context.Context, userID string, limit int) ([]RecentSet, error) {
	sets, err := s.repo.GetRecentSets(ctx, userID, limit)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get recent sets", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get recent sets")
	}
	return sets, nil
}

func (s *Service) GetUserStats(ctx context.Context, userID string) (*UserStats, error) {
	stats, err := s.repo.GetUserStats(ctx, userID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get user stats", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get user stats")
	}
	return stats, nil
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
	var count int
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

func (s *Service) GetWorkoutHistory(ctx context.Context, userID string, limit int) ([]WorkoutHistoryItem, error) {
	history, err := s.repo.GetWorkoutHistory(ctx, userID, limit)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get workout history", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get history")
	}
	return history, nil
}
