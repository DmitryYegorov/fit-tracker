package exercises

import (
	"context"
	"fmt"
)

type ExercisesRepository interface {
	CreateExercise(ctx context.Context, record exerciseRecord) (*Exercise, error)
	GetAllExercises(ctx context.Context) ([]Exercise, error)
}

type ExercisesService struct {
	repo ExercisesRepository
}

func NewExercisesService(repo ExercisesRepository) *ExercisesService {
	return &ExercisesService{repo: repo}
}

type CreateExerciseInput struct {
	Name        string `json:"name"`
	MuscleGroup string `json:"muscle_group"`
	Description string `json:"description"`
	Equipment   string `json:"equipment"`
	CreatedBy   string `json:"created_by"`
}

func (s *ExercisesService) CreateExercise(ctx context.Context, in CreateExerciseInput) (*Exercise, error) {
	record := exerciseRecord{
		Name:        in.Name,
		MuscleGroup: in.MuscleGroup,
		Description: in.Description,
		Equipment:   in.Equipment,
		CreatedBy:   in.CreatedBy,
	}
	exercise, err := s.repo.CreateExercise(ctx, record)
	if err != nil {
		return nil, fmt.Errorf("insert exerciese %v: %w", in, err)
	}
	return exercise, nil
}

func (s *ExercisesService) GetAllExercises(ctx context.Context) ([]Exercise, error) {
	exercises, err := s.repo.GetAllExercises(ctx)
	if err != nil {
		return nil, fmt.Errorf("get all exercises: %w", err)
	}
	return exercises, nil
}
