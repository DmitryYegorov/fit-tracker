package main

import (
	"fit-tracker/config"
	"fit-tracker/internal/migrator"
	"fmt"
	"log/slog"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.NewConfig()
	if cfg == nil {
		slog.Error("Cannot create config", slog.Any("err", err))
		os.Exit(1)
	}
	if err != nil {
		slog.Error("Cannot run server", slog.Any("err", err))
		os.Exit(1)
	}

	if err := migrator.Run(cfg); err != nil {
		slog.Error("Cannot run migrator", slog.Any("err", err))
		os.Exit(1)
	}

	r := gin.Default()

	r.GET("/", func(ctx *gin.Context) {
		ctx.JSON(http.StatusOK, gin.H{
			"message": "hello, workd!",
		})
	})

	err = r.Run(fmt.Sprintf("localhost:%s", cfg.Port))
	if err != nil {
		slog.Error("Error when server is running: %w", slog.Any("err", err))
		os.Exit(1)
	}

	slog.Info("Server starting...")
}
