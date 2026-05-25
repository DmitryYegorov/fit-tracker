package programs

import (
	"context"
	"net/http"

	"fit-tracker/internal/auth"

	"github.com/gin-gonic/gin"
)

type ProgramServiceInterface interface {
	CreateProgram(ctx context.Context, in createProgramInput) (*Program, error)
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
	IsActive    bool               `json:"is_active"`
	Days        []CreateDayRequest `json:"days"`
}

type CreateDayRequest struct {
	DayNumber uint                       `json:"day_number" binding:"required"`
	Notes     string                     `json:"notes"`
	Exercises []CreateDayExerciseRequest `json:"exercises"`
}

type CreateDayExerciseRequest struct {
	ExerciseID string `json:"exercise_id" binding:"required"`
	SetsMin    int    `json:"sets_min" binding:"required"`
	SetsMax    *int   `json:"sets_max"`
	RepsMin    int    `json:"reps_min" binding:"required"`
	RepsMax    *int   `json:"reps_max"`
}

func (h *Handler) Register(r *gin.RouterGroup) {
	r.POST("/programs", h.CreateProgram)
}

func (h *Handler) CreateProgram(ctx *gin.Context) {
	var req CreateProgramRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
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
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create program"})
		return
	}

	ctx.JSON(http.StatusCreated, program)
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
