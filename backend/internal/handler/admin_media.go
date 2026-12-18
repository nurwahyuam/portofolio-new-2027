package handler

import (
	"errors"
	"log/slog"
	"strings"
	"time"

	"portfolio/backend/internal/service"

	"github.com/gin-gonic/gin"
)

const (
	manualGrace = 30 * time.Minute // "delete all unused" keeps files uploaded in the last 30 minutes
	autoGrace   = 24 * time.Hour   // background sweep keeps files uploaded in the last 24 hours
)

// trackMedia runs a write and then deletes files that this write stopped referencing
// (replaced cover/image, edited-out image, deleted post or project).
func (a *Admin) trackMedia(op func() error) error {
	before, berr := a.svc.UsedUploads()
	if err := op(); err != nil {
		return err
	}
	if berr != nil {
		return nil
	}
	if after, err := a.svc.UsedUploads(); err == nil {
		a.svc.RemoveDropped(a.cfg.UploadDir, before, after)
	}
	return nil
}

func (a *Admin) registerMedia(p *gin.RouterGroup) {
	p.GET("/media", func(c *gin.Context) { v, err := a.svc.Media(a.cfg.UploadDir); reply(c, v, err) })
	p.DELETE("/media/:name", func(c *gin.Context) {
		err := a.svc.DeleteMedia(a.cfg.UploadDir, c.Param("name"))
		var inUse *service.MediaInUseError
		switch {
		case errors.As(err, &inUse):
			c.JSON(409, gin.H{"error": "Gambar masih dipakai di: " + strings.Join(inUse.UsedBy, "; ")})
		case errors.Is(err, service.ErrBadMedia):
			c.JSON(400, gin.H{"error": "invalid name"})
		case err != nil:
			fail(c, err)
		default:
			c.Status(204)
		}
	})
	p.POST("/media/cleanup", func(c *gin.Context) {
		v, err := a.svc.CleanupMedia(a.cfg.UploadDir, manualGrace)
		reply(c, v, err)
	})
	go a.janitor()
}

// janitor sweeps unreferenced uploads on startup and then hourly.
func (a *Admin) janitor() {
	run := func() {
		res, err := a.svc.CleanupMedia(a.cfg.UploadDir, autoGrace)
		if err != nil {
			slog.Warn("media cleanup failed", "err", err)
		} else if res.Deleted > 0 {
			slog.Info("media cleanup", "deleted", res.Deleted, "freedBytes", res.FreedBytes)
		}
	}
	run()
	for range time.Tick(time.Hour) {
		run()
	}
}
