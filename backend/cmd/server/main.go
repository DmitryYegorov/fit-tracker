package main

import (
	"context"
	"database/sql"
	"fit-tracker/config"
	"fit-tracker/internal/analytics"
	"fit-tracker/internal/auth"
	"fit-tracker/internal/exercises"
	"fit-tracker/internal/migrator"
	"fit-tracker/internal/outbox"
	"fit-tracker/internal/programs"
	"fit-tracker/internal/workout"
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

	workoutRepo := workout.NewPostgresRepository(db)
	workoutService := workout.NewService(workoutRepo)
	workoutHandler := workout.NewHandler(workoutService)

	analyticsRepo := analytics.NewRepository(db)
	analyticsService := analytics.NewService(analyticsRepo)
	analyticsHandler := analytics.NewHandler(analyticsService)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
		MaxAge:           12 * time.Hour,
	}))

	apiV1 := r.Group("/api/v1")

	authHandler.Register(apiV1.Group("/auth"))

	protectedV1 := apiV1.Group("")
	protectedV1.Use(authHandler.AuthMiddleware())

	programsHandler.Register(protectedV1)
	exercisesHandler.Register(protectedV1)
	workoutHandler.Register(protectedV1)
	analyticsHandler.Register(protectedV1)

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	kafkaBroker := "kafka:9092"

	outboxWorker := outbox.NewWorker(db, kafkaBroker)
	go outboxWorker.Run(ctx)

	analyticsConsumer := analytics.NewConsumer(analyticsService, kafkaBroker)
	go analyticsConsumer.Run(ctx)

	slog.Info("server starting", slog.String("addr", cfg.Port))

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
