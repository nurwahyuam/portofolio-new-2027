package handler

import (
	"errors"
	"log/slog"

	"portfolio/backend/internal/service"

	"github.com/gin-gonic/gin"
)

// GitHub returns {"data": null} when no GitHub username is configured.
func (h *Handler) GitHub(c *gin.Context) {
	v, err := h.svc.GitHub()
	if errors.Is(err, service.ErrNoGithub) {
		c.JSON(200, gin.H{"data": nil})
		return
	}
	if err != nil {
		slog.Warn("github fetch failed", "err", err)
		c.JSON(502, gin.H{"error": "github unavailable"})
		return
	}
	c.Header("Cache-Control", "public, max-age=600")
	c.JSON(200, gin.H{"data": v})
}
