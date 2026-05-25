package auth

import "time"

type User struct {
	ID        string    `json:"id"         db:"id"`
	Type      string    `json:"type"       db:"type"`
	Name      string    `json:"name"       db:"name"`
	Password  string    `json:"-"          db:"password"`
	Email     string    `json:"email"      db:"email"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
	UpdatedAt time.Time `json:"updated_at" db:"updated_at"`
}
