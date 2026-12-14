package analytics

import (
	"context"
	"log/slog"

	handle_errors "fit-tracker/internal/errors"
)

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) GetUserStats(ctx context.Context, userID string) (*UserStats, error) {
	stats, err := s.repo.GetUserStats(ctx, userID)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get user stats", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get user stats")
	}
	return stats, nil
}

func (s *Service) GetRecentSets(ctx context.Context, userID string, limit int) ([]RecentSet, error) {
	sets, err := s.repo.GetRecentSets(ctx, userID, limit)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get recent sets", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get recent sets")
	}
	return sets, nil
}

func (s *Service) GetWorkoutHistory(ctx context.Context, userID string, limit int) ([]WorkoutHistoryItem, error) {
	history, err := s.repo.GetWorkoutHistory(ctx, userID, limit)
	if err != nil {
		slog.ErrorContext(ctx, "failed to get workout history", "err", err, "user_id", userID)
		return nil, handle_errors.InternalServerError("failed to get history")
	}
	return history, nil
}

func (s *Service) HandleWorkoutFinished(ctx context.Context, event WorkoutFinishedEvent) error {
	return s.repo.IncrementUserStats(ctx, event.UserID, event.Volume, event.Sets)
}
