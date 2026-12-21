package routes

import (
	"log/slog"
	"net/http"
	"os"
	"strings"

	"portfolio/backend/internal/config"
	"portfolio/backend/internal/handler"
	"portfolio/backend/internal/middleware"

	"github.com/gin-gonic/gin"
)

func New(cfg config.Config, h *handler.Handler, a *handler.Admin) *gin.Engine {
	gin.SetMode(cfg.GinMode)
	r := gin.New()

	// Trust no proxy by default so X-Forwarded-For cannot be spoofed (affects rate limits and visitor stats).
	// Behind a reverse proxy, set TRUSTED_PROXIES (comma-separated IPs or CIDRs).
	var proxies []string
	for _, p := range strings.Split(cfg.TrustedProxies, ",") {
		if p = strings.TrimSpace(p); p != "" {
			proxies = append(proxies, p)
		}
	}
	if err := r.SetTrustedProxies(proxies); err != nil {
		slog.Error("invalid TRUSTED_PROXIES, trusting no proxy", "err", err)
		_ = r.SetTrustedProxies(nil)
	}

	r.Use(gin.Logger(), gin.Recovery(), middleware.SecurityHeaders(), middleware.CORS(cfg.AllowedOrigin))
	r.GET("/healthz", func(c *gin.Context) { c.Status(http.StatusNoContent) })

	v1 := r.Group("/api/v1")
	v1.GET("/profile", h.Profile)
	v1.GET("/projects", h.Projects)
	v1.GET("/projects/:slug", h.Project)
	v1.GET("/skills", h.Skills)
	v1.GET("/experiences", h.Experiences)
	v1.GET("/config", h.Config)
	v1.GET("/github", middleware.RateLimit(2, 10), h.GitHub)
	v1.GET("/posts", h.Posts)
	v1.GET("/posts/:slug", h.Post)
	v1.POST("/track", middleware.RateLimit(5, 30), h.Track)
	v1.POST("/contact", middleware.RateLimit(0.1, 3), h.Contact) // ~1 per 10s, burst 3

	_ = os.MkdirAll(cfg.UploadDir, 0o755)
	uploads := r.Group("/uploads", func(c *gin.Context) {
		c.Header("Cache-Control", "public, max-age=31536000, immutable")
		c.Next()
	})
	uploads.StaticFS("/", gin.Dir(cfg.UploadDir, false)) // directory listing disabled

	if cfg.AdminPassword != "" && len(cfg.JWTSecret) >= 32 {
		a.Register(v1)
	} else {
		slog.Warn("admin panel disabled: set ADMIN_PASSWORD and JWT_SECRET (min 32 chars)")
	}
	return r
}
