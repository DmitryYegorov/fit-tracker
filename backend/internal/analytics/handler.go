package analytics

import (
	"net/http"

	"fit-tracker/internal/auth"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) Register(r *gin.RouterGroup) {
	analytics := r.Group("/workout")
	{
		analytics.GET("/stats", h.GetUserStats)
		analytics.GET("/recent-sets", h.GetRecentSets)
		analytics.GET("/history", h.GetWorkoutHistory)
	}
}

func (h *Handler) GetUserStats(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	stats, err := h.service.GetUserStats(ctx.Request.Context(), userID)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, stats)
}

func (h *Handler) GetRecentSets(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	sets, err := h.service.GetRecentSets(ctx.Request.Context(), userID, 5)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, sets)
}

func (h *Handler) GetWorkoutHistory(ctx *gin.Context) {
	userID, ok := auth.GetUserIDFromContext(ctx)
	if !ok {
		ctx.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	history, err := h.service.GetWorkoutHistory(ctx.Request.Context(), userID, 50)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	ctx.JSON(http.StatusOK, history)
}
