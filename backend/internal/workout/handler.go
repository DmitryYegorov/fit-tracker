package workout

import (
	"context"
	"errors"
	"net/http"

	"fit-tracker/internal/auth"
	handle_errors "fit-tracker/internal/errors"

	"github.com/gin-gonic/gin"
)

type ServiceInterface interface {
	StartSession(ctx context.Context, userID string) (*StartSessionResponse, error)
	AddSet(ctx context.Context, userID, sessionID string, req AddSetRequest) (*Set, error)
	FinishSession(ctx context.Context, userID, sessionID string) error
	GetUserPrograms(ctx context.Context, userID string) ([]UserProgram, error)
	ActivateProgram(ctx context.Context, userID, programID string) error
	GetActiveSession(ctx context.Context, userID string) (*Session, error)
	GetRecentSets(ctx context.Context, userID string, limit int) ([]RecentSet, error)
	GetUserStats(ctx context.Context, userID string) (*UserStats, error)
	GetSessionDetails(ctx context.Context, userID, sessionID string) (*StartSessionResponse, error)
	DeleteSession(ctx context.Context, userID, sessionID string) error
	GetWorkoutHistory(ctx context.Context, userID string, limit int) ([]WorkoutHistoryItem, error)
}

type Handler struct {
	service ServiceInterface
}

func NewHandler(service ServiceInterface) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Register(r *gin.RouterGroup) {
	workout := r.Group("/workout")
	{
		workout.GET("/programs", h.GetUserPrograms)
		workout.POST("/programs/:program_id/activate", h.ActivateProgram)
		workout.POST("/sessions/start", h.StartSession)
		workout.GET("/sessions/:id", h.GetSessionDetails)
		workout.DELETE("/sessions/:id", h.DeleteSession)

		workout.POST("/sessions/:id/sets", h.AddSet)
		workout.POST("/sessions/:id/finish", h.FinishSession)
		workout.GET("/sessions/active", h.GetActiveSession)

		workout.GET("/recent-sets", h.GetRecentSets)
		workout.GET("/stats", h.GetUserStats)
		workout.GET("/history", h.GetWorkoutHistory)
	}
}

func handleError(ctx *gin.Context, err error) {
	var appErr *handle_errors.AppError
	if errors.As(err, &appErr) {
		ctx.JSON(appErr.StatusCode, gin.H{"error": appErr.Message})
		return
	}
	ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
}

func (h *Handler) GetUserPrograms(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	programs, err := h.service.GetUserPrograms(ctx.Request.Context(), userID)
	if err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, programs)
}

func (h *Handler) ActivateProgram(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	programID := ctx.Param("program_id")
	if err := h.service.ActivateProgram(ctx.Request.Context(), userID, programID); err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"status": "activated"})
}

func (h *Handler) StartSession(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	resp, err := h.service.StartSession(ctx.Request.Context(), userID)
	if err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, resp)
}

func (h *Handler) AddSet(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	sessionID := ctx.Param("id")

	var req AddSetRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	set, err := h.service.AddSet(ctx.Request.Context(), userID, sessionID, req)
	if err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusCreated, set)
}

func (h *Handler) FinishSession(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	sessionID := ctx.Param("id")

	if err := h.service.FinishSession(ctx.Request.Context(), userID, sessionID); err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"status": "finished"})
}

func (h *Handler) GetActiveSession(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	session, err := h.service.GetActiveSession(ctx.Request.Context(), userID)
	if err != nil {
		handleError(ctx, err)
		return
	}

	if session == nil {
		ctx.JSON(http.StatusOK, nil)
		return
	}

	ctx.JSON(http.StatusOK, session)
}

func (h *Handler) GetRecentSets(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	sets, err := h.service.GetRecentSets(ctx.Request.Context(), userID, 5)
	if err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, sets)
}

func (h *Handler) GetUserStats(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	stats, err := h.service.GetUserStats(ctx.Request.Context(), userID)
	if err != nil {
		handleError(ctx, err)
		return
	}

	ctx.JSON(http.StatusOK, stats)
}

func (h *Handler) GetSessionDetails(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	sessionID := ctx.Param("id")
	resp, err := h.service.GetSessionDetails(ctx.Request.Context(), userID, sessionID)
	if err != nil {
		handleError(ctx, err)
		return
	}
	ctx.JSON(http.StatusOK, resp)
}

func (h *Handler) DeleteSession(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	sessionID := ctx.Param("id")
	if err := h.service.DeleteSession(ctx.Request.Context(), userID, sessionID); err != nil {
		handleError(ctx, err)
		return
	}
	ctx.JSON(http.StatusOK, gin.H{"status": "deleted"})
}

func (h *Handler) GetWorkoutHistory(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	history, err := h.service.GetWorkoutHistory(ctx.Request.Context(), userID, 50)
	if err != nil {
		handleError(ctx, err)
		return
	}
	ctx.JSON(http.StatusOK, history)
}
