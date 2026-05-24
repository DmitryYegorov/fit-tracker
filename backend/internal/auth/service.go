package auth

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type authService struct {
	repo *authRepository
}

type RegisterUserInput struct {
	Name     string `json:"name"`
	Password string `json:"password"`
	Email    string `json:"email"`
}

type RegisterUserOutput struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

type LoginUserInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type LoginUserOutput struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
}

// NewAuthService creates a new instance of authService
func NewAuthService(repo *authRepository) *authService {
	return &authService{repo: repo}
}

func (s *authService) RegisterUser(ctx context.Context, in RegisterUserInput) (*RegisterUserOutput, *AuthError) {
	if err := ValidateEmail(in.Email); err != nil {
		return nil, BadRequest(err.Error())
	}
	if err := ValidatePassword(in.Password); err != nil {
		return nil, BadRequest(err.Error())
	}

	existed, err := s.repo.GetUserByEmail(ctx, in.Email)
	if err == nil && existed != nil {
		return nil, Conflict("user already exists")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, InternalServerError("failed to hash password")
	}
	in.Password = string(hash)

	user, err := s.repo.CreateUser(ctx, CreateUserInput{
		Name:     in.Name,
		Password: in.Password,
		Email:    in.Email,
	})
	if err != nil {
		slog.ErrorContext(ctx, "failed to create user", "err", err)
		return nil, InternalServerError("failed to create user")
	}

	return &RegisterUserOutput{
		ID:    user.ID,
		Name:  user.Name,
		Email: user.Email,
	}, nil
}

func (s *authService) LoginUser(ctx context.Context, in LoginUserInput) (*LoginUserOutput, *AuthError) {
	user, err := s.repo.GetUserByEmail(ctx, in.Email)
	if err != nil {
		return nil, Unauthorized("invalid credentials")
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(in.Password))
	if err != nil {
		return nil, Unauthorized("invalid credentials")
	}

	return &LoginUserOutput{
		ID:    user.ID,
		Name:  user.Name,
		Email: user.Email,
	}, nil
}

func handleServiceError(ctx *gin.Context, err error) {
	var authErr *AuthError
	if errors.As(err, &authErr) {
		// Внутренние ошибки логируем с оригинальной причиной
		if authErr.StatusCode == http.StatusInternalServerError {
			slog.ErrorContext(
				ctx.Request.Context(),
				"internal error",
				"path", ctx.FullPath(),
				"err", authErr.Err,
			)
			// Клиенту — только безопасное сообщение
			respondError(ctx, http.StatusInternalServerError, "something went wrong", "")
			return
		}

		respondError(ctx, authErr.StatusCode, authErr.Message, "")
		return
	}

	// Неожиданная ошибка без типа
	slog.ErrorContext(ctx.Request.Context(), "unhandled error", "err", err)
	respondError(ctx, http.StatusInternalServerError, "something went wrong", "")
}

type errorResponse struct {
	Error   string `json:"error"`
	Details string `json:"details,omitempty"` // только для 4xx, не для 5xx
}

func respondError(c *gin.Context, status int, message, details string) {
	c.JSON(status, errorResponse{
		Error:   message,
		Details: details,
	})
}
