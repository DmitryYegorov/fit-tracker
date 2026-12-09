package auth

import (
	"errors"
	handle_errors "fit-tracker/internal/errors"
	"net/http"

	"github.com/gin-gonic/gin"
)

type RegisterRequest struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type RegisterResponse struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

type LoginUserRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type LoginUserOutput struct {
	Token string `json:"token"`
}

type Handler struct {
	service *authService
}

func NewHandler(svc *authService) *Handler {
	return &Handler{service: svc}
}

func (h *Handler) Register(r *gin.RouterGroup) {
	r.POST("/register", h.RegisterUser)
	r.POST("/login", h.LoginUser)

	authorized := r.Group("")
	authorized.Use(h.AuthMiddleware())
	authorized.GET("/me", h.Me)
}

func (h *Handler) RegisterUser(ctx *gin.Context) {
	var req RegisterRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, err := h.service.RegisterUser(ctx.Request.Context(), RegisterUserInput{
		Name:     req.Name,
		Email:    req.Email,
		Password: req.Password,
	})
	if err != nil {
		var appErr *handle_errors.AppError
		if errors.As(err, &appErr) {
			ctx.JSON(appErr.StatusCode, gin.H{"error": appErr.Message})
		} else {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		}
		return
	}

	ctx.JSON(http.StatusCreated, RegisterResponse{
		ID:    user.ID,
		Name:  user.Name,
		Email: user.Email,
	})

}

func (h *Handler) LoginUser(ctx *gin.Context) {
	var req LoginUserRequest

	if err := ctx.ShouldBindJSON(&req); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	token, err := h.service.LoginUser(ctx.Request.Context(), LoginUserInput{
		Email:    req.Email,
		Password: req.Password,
	})
	if err != nil {
		var appErr *handle_errors.AppError
		if errors.As(err, &appErr) {
			ctx.JSON(appErr.StatusCode, gin.H{"error": appErr.Message})
		} else {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
		}
		return
	}

	ctx.JSON(http.StatusOK, LoginUserOutput{
		Token: token,
	})
}

type MeResponse struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

func (h *Handler) Me(c *gin.Context) {
	userID, ok := GetUserIDFromContext(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	user, appErr := h.service.GetUserByID(c.Request.Context(), userID)
	if appErr != nil {
		c.JSON(appErr.StatusCode, gin.H{"error": appErr.Message})
		return
	}

	c.JSON(http.StatusOK, MeResponse{
		ID:    user.ID,
		Name:  user.Name,
		Email: user.Email,
	})
}
