package routes

import (
	"net/http"

	"portfolio/backend/internal/config"
	"portfolio/backend/internal/handler"
	"portfolio/backend/internal/middleware"

	"github.com/gin-gonic/gin"
)

func New(cfg config.Config, h *handler.Handler) *gin.Engine {
	gin.SetMode(cfg.GinMode)
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery(), middleware.SecurityHeaders(), middleware.CORS(cfg.AllowedOrigin))
	r.GET("/healthz", func(c *gin.Context) { c.Status(http.StatusNoContent) })

	v1 := r.Group("/api/v1")
	v1.GET("/profile", h.Profile)
	v1.GET("/projects", h.Projects)
	v1.GET("/projects/:slug", h.Project)
	v1.GET("/skills", h.Skills)
	v1.GET("/experiences", h.Experiences)
	v1.POST("/contact", middleware.RateLimit(0.1, 3), h.Contact) // ~1 per 10s, burst 3
	return r
}
