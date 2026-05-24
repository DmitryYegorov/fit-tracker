package auth

import "errors"

var (
	ErrUserAlreadyExists  = errors.New("user already exists")
	ErrInvalidCredentials = errors.New("invalid credentials")
)

type AuthError struct {
	Message    string
	StatusCode int
	Err        error
}

func (e *AuthError) Error() string { return e.Message }
func (e *AuthError) Unwrap() error { return e.Err }

func BadRequest(message string) *AuthError {
	return &AuthError{
		Message:    message,
		StatusCode: 400,
		Err:        errors.New(message),
	}
}

func Unauthorized(message string) *AuthError {
	return &AuthError{
		Message:    message,
		StatusCode: 401,
	}
}

func InternalServerError(message string) *AuthError {
	return &AuthError{
		Message:    message,
		StatusCode: 500,
	}
}

func Conflict(message string) *AuthError {
	return &AuthError{
		Message:    message,
		StatusCode: 409,
	}
}
