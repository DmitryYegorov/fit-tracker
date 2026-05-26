package handle_errors

import (
	"errors"
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"
)

var (
	ErrUserAlreadyExists  = errors.New("user already exists")
	ErrInvalidCredentials = errors.New("invalid credentials")

	ErrProgramNotFound = errors.New("program not found")
)

type AppError struct {
	Message    string
	StatusCode int
	Err        error
}

func (e *AppError) Error() string { return e.Message }
func (e *AppError) Unwrap() error { return e.Err }

func BadRequest(message string) *AppError {
	return &AppError{
		Message:    message,
		StatusCode: 400,
		Err:        errors.New(message),
	}
}

func Unauthorized(message string) *AppError {
	return &AppError{
		Message:    message,
		StatusCode: 401,
	}
}

func InternalServerError(message string) *AppError {
	return &AppError{
		Message:    message,
		StatusCode: 500,
	}
}

func Conflict(message string) *AppError {
	return &AppError{
		Message:    message,
		StatusCode: 409,
	}
}

func NotFound(message string) *AppError {
	return &AppError{
		Message:    message,
		StatusCode: 404,
		Err:        errors.New(message),
	}
}

func HandleServiceError(ctx *gin.Context, err error) {
	var appErr *AppError
	if errors.As(err, &appErr) {
		// Внутренние ошибки логируем с оригинальной причиной
		if appErr.StatusCode == http.StatusInternalServerError {
			slog.ErrorContext(
				ctx.Request.Context(),
				"internal error",
				"path", ctx.FullPath(),
				"err", appErr.Err,
			)
			// Клиенту — только безопасное сообщение
			respondError(ctx, http.StatusInternalServerError, "something went wrong", "")
			return
		}

		respondError(ctx, appErr.StatusCode, appErr.Message, "")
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
