package handler

import (
	"errors"
	"log/slog"
	"net/http"

	"portfolio/backend/internal/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Handler struct{ svc *service.Service }

func New(s *service.Service) *Handler { return &Handler{s} }

func fail(c *gin.Context, err error) {
	if errors.Is(err, gorm.ErrRecordNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		return
	}
	slog.Error("request failed", "path", c.FullPath(), "err", err)
	c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
}

func reply[T any](c *gin.Context, v T, err error) {
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": v})
}

func (h *Handler) Profile(c *gin.Context)     { v, err := h.svc.Profile(); reply(c, v, err) }
func (h *Handler) Projects(c *gin.Context)    { v, err := h.svc.Projects(); reply(c, v, err) }
func (h *Handler) Project(c *gin.Context)     { v, err := h.svc.Project(c.Param("slug")); reply(c, v, err) }
func (h *Handler) Skills(c *gin.Context)      { v, err := h.svc.Skills(); reply(c, v, err) }
func (h *Handler) Experiences(c *gin.Context) { v, err := h.svc.Experiences(); reply(c, v, err) }

type contactReq struct {
	Name    string `json:"name" binding:"required,min=2,max=100"`
	Email   string `json:"email" binding:"required,email,max=254"`
	Message string `json:"message" binding:"required,min=10,max=2000"`
	Website string `json:"website"` // honeypot: must stay empty
	Captcha string `json:"captcha" binding:"max=4096"`
}

func (h *Handler) Contact(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 16<<10)
	var r contactReq
	if err := c.ShouldBindJSON(&r); err != nil {
		c.JSON(http.StatusUnprocessableEntity, gin.H{"error": "Invalid data: check the length of your name, email, and message.", "code": "invalid_input"})
		return
	}
	if r.Website != "" { // bot: pretend success
		c.JSON(http.StatusAccepted, gin.H{"data": "received"})
		return
	}
	if err := h.svc.VerifyCaptcha(r.Captcha, c.ClientIP()); err != nil {
		if errors.Is(err, service.ErrCaptchaFailed) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Captcha verification failed. Tick “I’m not a robot” and try again.", "code": "captcha_failed"})
			return
		}
		slog.Warn("captcha verification unavailable", "err", err)
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "The verification service is unavailable. Please try again later.", "code": "captcha_unavailable"})
		return
	}
	if err := h.svc.SubmitContact(r.Name, r.Email, r.Message, c.ClientIP()); err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": "received"})
}
