package main

import (
	"io/fs"
	"log/slog"
	"os"
	"sort"
	"strings"

	"portfolio/backend/internal/config"
	"portfolio/backend/internal/handler"
	"portfolio/backend/internal/repository"
	"portfolio/backend/internal/routes"
	"portfolio/backend/internal/service"
	"portfolio/backend/migrations"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func main() {
	cfg := config.Load()
	db, err := gorm.Open(mysql.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		slog.Error("db connect", "err", err)
		os.Exit(1)
	}
	if err := migrate(db); err != nil {
		slog.Error("migrate", "err", err)
		os.Exit(1)
	}
	svc := service.New(repository.New(db))
	if err := routes.New(cfg, handler.New(svc), handler.NewAdmin(svc, cfg)).Run(":" + cfg.Port); err != nil {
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
		for _, stmt := range strings.Split(string(b), ";") {
			if strings.TrimSpace(stmt) == "" {
				continue
			}
			if err := db.Exec(stmt).Error; err != nil {
				return err
			}
		}
	}
	return nil
}
