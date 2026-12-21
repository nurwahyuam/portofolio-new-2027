package service

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

// Google reCAPTCHA v2 ("I'm not a robot") verification for the contact form.
// Enabled only when BOTH RECAPTCHA_SITE_KEY and RECAPTCHA_SECRET are set; otherwise the form works as before.

var ErrCaptchaFailed = errors.New("captcha verification failed")

var captchaClient = &http.Client{Timeout: 6 * time.Second}

func captchaKeys() (site, secret string) {
	return strings.TrimSpace(os.Getenv("RECAPTCHA_SITE_KEY")), strings.TrimSpace(os.Getenv("RECAPTCHA_SECRET"))
}

// CaptchaSiteKey returns the public site key, or "" when reCAPTCHA is not fully configured.
func (s *Service) CaptchaSiteKey() string {
	site, secret := captchaKeys()
	if site == "" || secret == "" {
		return ""
	}
	return site
}

// VerifyCaptcha returns nil when the token is valid (or captcha is disabled), ErrCaptchaFailed when the
// visitor failed the check, and another error when verification itself could not be performed.
func (s *Service) VerifyCaptcha(token, ip string) error {
	site, secret := captchaKeys()
	if site == "" || secret == "" {
		return nil
	}
	token = strings.TrimSpace(token)
	if token == "" {
		return ErrCaptchaFailed
	}
	res, err := captchaClient.PostForm("https://www.google.com/recaptcha/api/siteverify",
		url.Values{"secret": {secret}, "response": {token}, "remoteip": {ip}})
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("recaptcha api returned %d", res.StatusCode)
	}
	var out struct {
		Success    bool     `json:"success"`
		ErrorCodes []string `json:"error-codes"`
	}
	if err := json.NewDecoder(io.LimitReader(res.Body, 1<<16)).Decode(&out); err != nil {
		return err
	}
	if out.Success {
		return nil
	}
	for _, code := range out.ErrorCodes { // wrong keys are our problem, not the visitor's
		if code == "missing-input-secret" || code == "invalid-input-secret" {
			return fmt.Errorf("recaptcha misconfigured: %v", out.ErrorCodes)
		}
	}
	return ErrCaptchaFailed
}
