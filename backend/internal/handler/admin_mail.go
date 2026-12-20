package handler

import (
	"portfolio/backend/internal/middleware"

	"github.com/gin-gonic/gin"
)

func (a *Admin) registerMail(p *gin.RouterGroup) {
	p.GET("/mail", func(c *gin.Context) { c.JSON(200, gin.H{"data": a.svc.MailStatus()}) })
	p.POST("/mail/test", middleware.RateLimit(0.2, 3), func(c *gin.Context) {
		if err := a.svc.SendTestMail(); err != nil {
			msg := err.Error()
			if len(msg) > 200 {
				msg = msg[:200]
			}
			c.JSON(502, gin.H{"error": "Gagal mengirim: " + msg})
			return
		}
		c.JSON(200, gin.H{"data": "sent"})
	})
}
