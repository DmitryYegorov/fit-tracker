package migrator

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"github.com/golang-migrate/migrate"
	"github.com/golang-migrate/migrate/database/postgres"

	_ "github.com/golang-migrate/migrate/source/file"
	_ "github.com/lib/pq"
)

func Run(db *sql.DB) error {
	cwd, err := os.Getwd()
	if err != nil {
		return fmt.Errorf("Error during getting current working directory: %w", err)
	}
	driver, err := postgres.WithInstance(db, &postgres.Config{})
	if err != nil {
		return fmt.Errorf("Error during creating postgres driver instance: %w", err)
	}

	migrationsDirPath := "file://" + filepath.Join(cwd, "migrations")
	m, err := migrate.NewWithDatabaseInstance(
		migrationsDirPath,
		"", driver)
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
