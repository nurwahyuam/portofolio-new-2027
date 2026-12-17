package config

import (
	"os"
	"strings"
)

type Config struct {
	Port, DatabaseURL, AllowedOrigin, GinMode string
	AdminUsername, AdminPassword, JWTSecret   string
	TrustedProxies                            string
	UploadDir                                 string
}

func Load() Config {
	loadDotEnv()
	return Config{
		Port:           get("PORT", "8080"),
		DatabaseURL:    get("DATABASE_URL", "root:@tcp(127.0.0.1:3306)/portfolio?charset=utf8mb4&parseTime=True&loc=Local"),
		AllowedOrigin:  get("ALLOWED_ORIGIN", "http://localhost:5173"),
		GinMode:        get("GIN_MODE", "debug"),
		AdminUsername:  get("ADMIN_USERNAME", "admin"),
		AdminPassword:  get("ADMIN_PASSWORD", ""),
		JWTSecret:      get("JWT_SECRET", ""),
		UploadDir:      get("UPLOAD_DIR", "uploads"),
		TrustedProxies: get("TRUSTED_PROXIES", ""),
	}
}

// loadDotEnv reads KEY=VALUE lines from ./.env; real environment variables win.
func loadDotEnv() {
	b, err := os.ReadFile(".env")
	if err != nil {
		return
	}
	for _, l := range strings.Split(string(b), "\n") {
		l = strings.TrimSpace(l)
		if l == "" || strings.HasPrefix(l, "#") {
			continue
		}
		k, v, ok := strings.Cut(l, "=")
		k = strings.TrimSpace(k)
		if ok && os.Getenv(k) == "" {
			os.Setenv(k, strings.Trim(strings.TrimSpace(v), `"`))
		}
	}
}

func get(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}
