package main

import (
	"io/fs"
	"log/slog"
	"os"
	"sort"

	"portfolio/backend/internal/config"
	"portfolio/backend/internal/handler"
	"portfolio/backend/internal/repository"
	"portfolio/backend/internal/routes"
	"portfolio/backend/internal/service"
	"portfolio/backend/migrations"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	cfg := config.Load()
	db, err := gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		slog.Error("db connect", "err", err)
		os.Exit(1)
	}
	if err := migrate(db); err != nil {
		slog.Error("migrate", "err", err)
		os.Exit(1)
	}
	h := handler.New(service.New(repository.New(db)))
	if err := routes.New(cfg, h).Run(":" + cfg.Port); err != nil {
		slog.Error("server", "err", err)
		os.Exit(1)
	}
}

func migrate(db *gorm.DB) error {
	files, err := fs.Glob(migrations.FS, "*.sql")
	if err != nil {
		return err
	}
	sort.Strings(files)
	for _, f := range files {
		b, _ := migrations.FS.ReadFile(f)
		if err := db.Exec(string(b)).Error; err != nil {
			return err
		}
	}
	return nil
}
