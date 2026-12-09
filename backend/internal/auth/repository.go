package auth

import (
	"context"
	"database/sql"
	"fmt"
)

type authRepository struct {
	db *sql.DB
}

func NewAuthRepository(db *sql.DB) *authRepository {
	return &authRepository{db: db}
}

type CreateUserInput struct {
	Name     string `db:"name"`
	Password string `db:"password"`
	Email    string `db:"email"`
}

func (r *authRepository) CreateUser(ctx context.Context, input CreateUserInput) (*User, error) {
	query := `
		INSERT INTO users (name, email, password)
		VALUES ($1, $2, $3)
		RETURNING id, name, email, created_at
	`

	var user User
	err := r.db.QueryRowContext(ctx, query, input.Name, input.Email, input.Password).
		Scan(&user.ID, &user.Name, &user.Email, &user.CreatedAt)

	if err != nil {
		return nil, fmt.Errorf("create user: %w", err)
	}

	return &user, nil
}

func (r *authRepository) GetUserByEmail(ctx context.Context, email string) (*User, error) {
	query := "SELECT id, name, password, email FROM users WHERE email = $1"
	row := r.db.QueryRow(query, email)

	var user User
	err := row.Scan(&user.ID, &user.Name, &user.Password, &user.Email)
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *authRepository) GetUserByID(ctx context.Context, id string) (*User, error) {
	query := "SELECT id, name, email, created_at FROM users WHERE id = $1"
	row := r.db.QueryRowContext(ctx, query, id)

	var user User
	err := row.Scan(&user.ID, &user.Name, &user.Email, &user.CreatedAt)
	if err != nil {
		return nil, err
	}
	return &user, nil
}
