package handler

import "github.com/gin-gonic/gin"

// Config exposes only public settings. The reCAPTCHA site key is empty when captcha is disabled.
func (h *Handler) Config(c *gin.Context) {
	c.JSON(200, gin.H{"data": gin.H{"recaptchaSiteKey": h.svc.CaptchaSiteKey()}})
}
