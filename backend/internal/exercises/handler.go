package exercises

import (
	"context"
	"errors"
	"fit-tracker/internal/auth"
	handle_errors "fit-tracker/internal/errors"
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"
)

type exercisesHandler struct {
	service ExerciseServiceInterface
}

type ExerciseServiceInterface interface {
	CreateExercise(ctx context.Context, in CreateExerciseInput) (*Exercise, error)
	GetAllExercises(ctx context.Context) ([]Exercise, error)
}

func NewExercisesHandler(service ExerciseServiceInterface) *exercisesHandler {
	return &exercisesHandler{service: service}
}

func (h *exercisesHandler) Register(r *gin.RouterGroup) {
	r.POST("/exercises", h.CreateExercise)
	r.GET("/exercises", h.GetAllExercises)
}

type CreateExerciseRequest struct {
	Name        string `json:"name" binding:"required"`
	MuscleGroup string `json:"muscle_group" binding:"required"`
	Description string `json:"description" binding:"required"`
	Equipment   string `json:"equipment" binding:"required"`
}

type GetAllExercisesResponse struct {
	Exercises []Exercise `json:"exercises"`
}

func (h *exercisesHandler) CreateExercise(ctx *gin.Context) {
	var req CreateExerciseRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := auth.GetUserIDFromContext(ctx)

	exercise, err := h.service.CreateExercise(ctx.Request.Context(), CreateExerciseInput{
		Name:        req.Name,
		MuscleGroup: req.MuscleGroup,
		Description: req.Description,
		Equipment:   req.Equipment,
		CreatedBy:   userID,
	})
	if err != nil {
		slog.ErrorContext(ctx, "failed to create exercise", "err", err)

		var appErr *handle_errors.AppError
		if errors.As(err, &appErr) {
			ctx.JSON(appErr.StatusCode, gin.H{"error": appErr.Message})
		} else {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		}
		return
	}

	ctx.JSON(http.StatusCreated, exercise)
}

func (h *exercisesHandler) GetAllExercises(ctx *gin.Context) {
	exercises, err := h.service.GetAllExercises(ctx.Request.Context())
	if err != nil {
		slog.ErrorContext(ctx, "failed to get exercises", "err", err)

		var appErr *handle_errors.AppError
		if errors.As(err, &appErr) {
			ctx.JSON(appErr.StatusCode, gin.H{"error": appErr.Message})
		} else {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		}
		return
	}

	ctx.JSON(http.StatusOK, exercises)
}
