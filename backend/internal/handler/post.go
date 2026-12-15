package handler

import "github.com/gin-gonic/gin"

func (h *Handler) Posts(c *gin.Context) { v, err := h.svc.Posts(); reply(c, v, err) }
func (h *Handler) Post(c *gin.Context)  { v, err := h.svc.Post(c.Param("slug")); reply(c, v, err) }
