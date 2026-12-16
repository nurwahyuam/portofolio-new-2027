package handler

import (
	"strconv"

	"github.com/gin-gonic/gin"
)

func (a *Admin) registerStats(p *gin.RouterGroup) {
	p.GET("/stats", func(c *gin.Context) {
		days := 30
		if n, err := strconv.Atoi(c.Query("days")); err == nil && (n == 7 || n == 30 || n == 90) {
			days = n
		}
		v, err := a.svc.Stats(days)
		reply(c, v, err)
	})
}
