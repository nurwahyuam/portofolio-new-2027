package config

import "os"

type Config struct{ Port, DatabaseURL, AllowedOrigin, GinMode string }

func Load() Config {
	return Config{
		Port:          get("PORT", "8080"),
		DatabaseURL:   get("DATABASE_URL", "root:@tcp(127.0.0.1:3306)/portfolio?charset=utf8mb4&parseTime=True&loc=Local"),
		AllowedOrigin: get("ALLOWED_ORIGIN", "http://localhost:5173"),
		GinMode:       get("GIN_MODE", "debug"),
	}
}

func get(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}