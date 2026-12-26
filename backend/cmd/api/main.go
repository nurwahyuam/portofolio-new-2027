package main

import (
	"crypto/tls"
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

	mysqldriver "github.com/go-sql-driver/mysql"
	gormmysql "gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func main() {
	cfg := config.Load()

	// Register TLS configuration for TiDB Cloud.
	err := mysqldriver.RegisterTLSConfig("tidb", &tls.Config{
		MinVersion: tls.VersionTLS12,
	})
	if err != nil {
		slog.Error("register TLS config", "err", err)
		os.Exit(1)
	}

	// Connect to TiDB Cloud using GORM.
	db, err := gorm.Open(gormmysql.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		slog.Error("database connection failed", "err", err)
		os.Exit(1)
	}

	// Verify database connection.
	sqlDB, err := db.DB()
	if err != nil {
		slog.Error("get database instance", "err", err)
		os.Exit(1)
	}

	if err := sqlDB.Ping(); err != nil {
		slog.Error("database ping failed", "err", err)
		os.Exit(1)
	}

	slog.Info("database connected successfully")

	// Run SQL migrations.
	if err := migrate(db); err != nil {
		slog.Error("database migration failed", "err", err)
		os.Exit(1)
	}

	slog.Info("database migration completed")

	// Initialize application services.
	repo := repository.New(db)
	svc := service.New(repo)

	// Initialize HTTP handlers.
	apiHandler := handler.New(svc)
	adminHandler := handler.NewAdmin(svc, cfg)

	// Start Gin HTTP server.
	server := routes.New(cfg, apiHandler, adminHandler)

	if err := server.Run(":" + cfg.Port); err != nil {
		slog.Error("server startup failed", "err", err)
		os.Exit(1)
	}
}

// migrate executes SQL migration files in alphabetical order.
func migrate(db *gorm.DB) error {
	files, err := fs.Glob(migrations.FS, "*.sql")
	if err != nil {
		return err
	}

	sort.Strings(files)

	for _, file := range files {
		content, err := migrations.FS.ReadFile(file)
		if err != nil {
			return err
		}

		statements := strings.Split(string(content), ";")

		for _, statement := range statements {
			statement = strings.TrimSpace(statement)

			if statement == "" {
				continue
			}

			if err := db.Exec(statement).Error; err != nil {
				slog.Error(
					"migration statement failed",
					"file", file,
					"err", err,
				)
				return err
			}
		}

		slog.Info("migration executed", "file", file)
	}

	return nil
}
