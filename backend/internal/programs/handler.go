package programs

import (
	"context"
	"log/slog"
	"net/http"

	"fit-tracker/internal/auth"
	handle_errors "fit-tracker/internal/errors"

	"github.com/gin-gonic/gin"
)

type ProgramServiceInterface interface {
	CreateProgram(ctx context.Context, in createProgramInput) (*Program, error)
	GetProgramDetailsById(ctx context.Context, programId string) (*Program, error)
	GetUserPrograms(ctx context.Context, userId string) ([]Program, error)
}

type Handler struct {
	service ProgramServiceInterface
}

func NewHandler(svc ProgramServiceInterface) *Handler {
	return &Handler{service: svc}
}

type CreateProgramRequest struct {
	Name        string             `json:"name" binding:"required"`
	Description string             `json:"description"`
	IsActive    bool               `json:"isActive"`
	Days        []CreateDayRequest `json:"days"`
}

type CreateDayRequest struct {
	DayNumber uint                       `json:"dayNumber" binding:"required"`
	Notes     string                     `json:"notes"`
	Exercises []CreateDayExerciseRequest `json:"exercises"`
}

type CreateDayExerciseRequest struct {
	ExerciseID string `json:"exerciseId" binding:"required"`
	SetsMin    int    `json:"setsMin" binding:"required"`
	SetsMax    *int   `json:"setsMax"`
	RepsMin    int    `json:"repsMin" binding:"required"`
	RepsMax    *int   `json:"repsMax"`
}

func (h *Handler) Register(r *gin.RouterGroup) {
	r.POST("/programs", h.CreateProgram)
	r.GET("/programs/:id", h.GetProgramDetailsById)
	r.GET("/programs", h.GetUserPrograms)
}

func (h *Handler) CreateProgram(ctx *gin.Context) {
	var req CreateProgramRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
		slog.Error("failed to bind create program request", "error", err)
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	program, err := h.service.CreateProgram(ctx.Request.Context(), mapCreateProgramRequest(userID, req))
	if err != nil {
		slog.Error("failed to create program", "error", err)
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create program"})
		return
	}

	ctx.JSON(http.StatusCreated, program)
}

func (h *Handler) GetProgramDetailsById(ctx *gin.Context) {
	programId := ctx.Param("id")
	program, err := h.service.GetProgramDetailsById(ctx.Request.Context(), programId)
	if err != nil {
		handle_errors.HandleServiceError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, program)
}

func (h *Handler) GetUserPrograms(ctx *gin.Context) {
	userId, _ := auth.GetUserIDFromContext(ctx)

	programs, err := h.service.GetUserPrograms(ctx.Request.Context(), userId)
	if err != nil {
		handle_errors.HandleServiceError(ctx, err)
	}

	ctx.JSON(http.StatusOK, programs)
}

func mapCreateProgramRequest(userID string, req CreateProgramRequest) createProgramInput {
	input := createProgramInput{
		CreatedBy:   userID,
		Name:        req.Name,
		Description: req.Description,
		IsActive:    req.IsActive,
	}

	for _, day := range req.Days {
		dayInput := createDayInput{
			DayNumber: day.DayNumber,
			Notes:     day.Notes,
		}
		for _, ex := range day.Exercises {
			dayInput.Exercises = append(dayInput.Exercises, createDayExerciseInput{
				ExerciseID: ex.ExerciseID,
				SetsMin:    ex.SetsMin,
				SetsMax:    ex.SetsMax,
				RepsMin:    ex.RepsMin,
				RepsMax:    ex.RepsMax,
			})
		}
		input.Days = append(input.Days, dayInput)
	}

	return input
}
