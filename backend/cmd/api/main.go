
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
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func main() {
	cfg := config.Load()

	// Register TiDB TLS configuration before opening database connection.
	if err := mysqldriver.RegisterTLSConfig("tidb", &tls.Config{
		MinVersion: tls.VersionTLS12,
	}); err != nil {
		slog.Error("register TiDB TLS", "err", err)
		os.Exit(1)
	}

	// Connect to MySQL / TiDB database.
	db, err := gorm.Open(mysql.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		slog.Error("db connect", "err", err)
		os.Exit(1)
	}

	// Run database migrations.
	if err := migrate(db); err != nil {
		slog.Error("migrate", "err", err)
		os.Exit(1)
	}

	// Initialize application services and handlers.
	svc := service.New(repository.New(db))

	// Start Gin server using Vercel PORT environment variable.
	if err := routes.New(
		cfg,
		handler.New(svc),
		handler.NewAdmin(svc, cfg),
	).Run(":" + cfg.Port); err != nil {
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
		b, err := migrations.FS.ReadFile(f)
		if err != nil {
			return err
		}

		for _, stmt := range strings.Split(string(b), ";") {
			stmt = strings.TrimSpace(stmt)
			if stmt == "" {
				continue
			}

			if err := db.Exec(stmt).Error; err != nil {
				return err
			}
		}
	}

	return nil
}
