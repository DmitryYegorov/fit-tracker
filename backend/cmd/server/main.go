package main

import (
	"context"
	"database/sql"
	"fit-tracker/config"
	"fit-tracker/internal/auth"
	"fit-tracker/internal/exercises"
	"fit-tracker/internal/migrator"
	"fit-tracker/internal/programs"
	"fmt"
	"log/slog"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.NewConfig()
	if cfg == nil {
		slog.Error("cannot create config", slog.Any("err", err))
		os.Exit(1)
	}
	if err != nil {
		slog.Error("cannot run server", slog.Any("err", err))
		os.Exit(1)
	}

	db, err := openDB(cfg.DB)
	if err != nil {
		slog.Error("cannot connect to db", slog.Any("err", err))
		os.Exit(1)
	}
	defer db.Close()

	// запускаем миграции
	if err := migrator.Run(db); err != nil {
		slog.Error("cannot run migrator", slog.Any("err", err))
		os.Exit(1)
	}

	authRepo := auth.NewAuthRepository(db)
	authService := auth.NewAuthService(authRepo, cfg.Auth)
	authHandler := auth.NewHandler(authService)

	programsRepo := programs.NewRepository(db)
	programsService := programs.NewProgramService(programsRepo)
	programsHandler := programs.NewHandler(programsService)

	exercisesRepo := exercises.NewExercisesRepository(db)
	exercisesService := exercises.NewExercisesService(exercisesRepo)
	exercisesHandler := exercises.NewExercisesHandler(exercisesService)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
		MaxAge:           12 * time.Hour,
	}))

	// регистрируем роуты
	api := r.Group("/api/v1/auth")
	authHandler.Register(api)

	protected := r.Group("/api/v1")
	protected.Use(authHandler.AuthMiddleware())

	programsHandler.Register(protected)
	exercisesHandler.Register(protected)

	// 1. сначала логируем, потом запускаем
	slog.Info("server starting", slog.String("addr", cfg.Port))

	// 2. правильный addr для r.Run
	if err := r.Run(":" + cfg.Port); err != nil {
		slog.Error("error when server is running", slog.Any("err", err))
		os.Exit(1)
	}
}

func openDB(cfg *config.DBConfig) (*sql.DB, error) {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.Host, cfg.Port, cfg.User, cfg.Password, cfg.Name,
	)

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, fmt.Errorf("open db: %w", err)
	}

	if err := db.PingContext(context.Background()); err != nil {
		return nil, fmt.Errorf("ping db: %w", err)
	}

	return db, nil
}
