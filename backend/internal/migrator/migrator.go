package migrator

import (
	"database/sql"
	"fit-tracker/config"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"github.com/golang-migrate/migrate"
	"github.com/golang-migrate/migrate/database/postgres"

	_ "github.com/golang-migrate/migrate/source/file"
	_ "github.com/lib/pq"
)

func Run(cfg *config.Config) error {
	cwd, _ := os.Getwd()
	dsn := fmt.Sprintf("postgres://%s:%s@localhost:%s/%s?sslmode=disable", cfg.DB.User, cfg.DB.Password, cfg.DB.Port, cfg.DB.Name)

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return fmt.Errorf("Error during opening connection to database: %w", err)
	}
	defer db.Close()

	driver, err := postgres.WithInstance(db, &postgres.Config{})
	if err != nil {
		return fmt.Errorf("Error during creating postgres driver instance: %w", err)
	}

	migrationsDirPath := "file://" + filepath.Join(cwd, "migrations")
	m, err := migrate.NewWithDatabaseInstance(
		migrationsDirPath,
		cfg.DB.Name, driver)
	if err != nil {
		return fmt.Errorf("Error during creating migrate instance: %w", err)
	}

	err = m.Up()
	if err != nil {
		if err == migrate.ErrNoChange {
			log.Println("Миграции не требуются")
		} else {
			log.Fatalf("Ошибка миграции: %v", err)
		}
	} else {
		log.Println("Миграции применены успешно!")
	}

	return nil
}
