package handler

import (
	"errors"
	"log/slog"
	"net/http"

	"portfolio/backend/internal/service"

	"github.com/gin-gonic/gin"
)

type trackReq struct {
	Path     string `json:"path" binding:"required,max=200"`
	Referrer string `json:"referrer" binding:"max=100"`
}

// Track always answers 204 so it never leaks why a view was ignored.
func (h *Handler) Track(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 2<<10)
	var r trackReq
	if err := c.ShouldBindJSON(&r); err != nil {
		c.Status(http.StatusBadRequest)
		return
	}
	if err := h.svc.Track(r.Path, r.Referrer, c.ClientIP(), c.Request.UserAgent()); err != nil && !errors.Is(err, service.ErrBadPath) {
		slog.Warn("track failed", "err", err)
	}
	c.Status(http.StatusNoContent)
}
