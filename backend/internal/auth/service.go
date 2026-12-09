package auth

import (
	"context"
	"database/sql"
	"errors"
	"fit-tracker/config"
	handle_errors "fit-tracker/internal/errors"
	"log/slog"
	"time"

	jwt "github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type authService struct {
	repo       *authRepository
	authConfig *config.AuthConfig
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

func NewAuthService(repo *authRepository, authConfig *config.AuthConfig) *authService {
	return &authService{repo: repo, authConfig: authConfig}
}

func (s *authService) RegisterUser(ctx context.Context, in RegisterUserInput) (*RegisterUserOutput, *handle_errors.AppError) {
	if err := ValidateEmail(in.Email); err != nil {
		return nil, handle_errors.BadRequest(err.Error())
	}
	if err := ValidatePassword(in.Password); err != nil {
		return nil, handle_errors.BadRequest(err.Error())
	}

	existed, err := s.repo.GetUserByEmail(ctx, in.Email)
	if err == nil && existed != nil {
		return nil, handle_errors.Conflict("user already exists")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, handle_errors.InternalServerError("failed to hash password")
	}
	in.Password = string(hash)

	user, err := s.repo.CreateUser(ctx, CreateUserInput{
		Name:     in.Name,
		Password: in.Password,
		Email:    in.Email,
	})
	if err != nil {
		slog.ErrorContext(ctx, "failed to create user", "err", err)
		return nil, handle_errors.InternalServerError("failed to create user")
	}

	return &RegisterUserOutput{
		ID:    user.ID,
		Name:  user.Name,
		Email: user.Email,
	}, nil
}

func (s *authService) LoginUser(ctx context.Context, in LoginUserInput) (string, *handle_errors.AppError) {
	user, err := s.repo.GetUserByEmail(ctx, in.Email)
	if err != nil {
		return "", handle_errors.Unauthorized("invalid credentials")
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(in.Password))
	if err != nil {
		return "", handle_errors.Unauthorized("invalid credentials")
	}

	token, err := s.CreateJwtToken(user.ID, user.Type)
	if err != nil {
		slog.ErrorContext(ctx, "failed to create JWT token", "err", err)
		return "", handle_errors.InternalServerError("failed to create token")
	}

	return token, nil
}

func (s *authService) GetUserByID(ctx context.Context, userId string) (*User, *handle_errors.AppError) {
	user, err := s.repo.GetUserByID(ctx, userId)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, handle_errors.NotFound("user not found")
		}
		slog.ErrorContext(ctx, "failed to get user by id", "err", err)
		return nil, handle_errors.InternalServerError("failed to get user")
	}

	return user, nil
}

func (s *authService) CreateJwtToken(userID string, userType string) (string, error) {
	return jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id":   userID,
		"user_type": userType,
		"exp":       time.Now().Add(time.Hour * 72).Unix(),
	}).SignedString([]byte(s.authConfig.JWTSecret))
}

func (s *authService) VerifyJwtToken(tokenStr string) (string, error) {
	token, err := jwt.Parse(tokenStr, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return []byte(s.authConfig.JWTSecret), nil
	})
	if err != nil || !token.Valid {
		return "", errors.New("invalid token")
	}

	if claims, ok := token.Claims.(jwt.MapClaims); ok {
		if userID, ok := claims["user_id"].(string); ok {
			return userID, nil
		}
	}

	return "", errors.New("invalid token claims")
}
