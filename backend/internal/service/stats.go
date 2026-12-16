package service

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"os"
	"regexp"
	"strings"
	"sync"
	"time"

	"portfolio/backend/internal/model"
)

var ErrBadPath = errors.New("path not trackable")

var (
	botRe  = regexp.MustCompile(`(?i)bot|crawl|spider|slurp|headless|preview|curl|wget|python|httpclient|monitor|lighthouse`)
	pathRe = regexp.MustCompile(`^/(blog(/[a-z0-9-]{1,120})?|projects/[a-z0-9-]{1,100})?$`)
	hostRe = regexp.MustCompile(`^[a-z0-9]([a-z0-9.-]{0,98}[a-z0-9])?$`)

	keyOnce sync.Once
	key     []byte
)

// hashKey uses JWT_SECRET when set (read lazily, after .env is loaded), else a random per-process key.
func hashKey() []byte {
	keyOnce.Do(func() {
		if k := os.Getenv("JWT_SECRET"); k != "" {
			key = []byte(k)
			return
		}
		key = make([]byte, 32)
		_, _ = rand.Read(key)
	})
	return key
}

func deviceOf(ua string) string {
	l := strings.ToLower(ua)
	switch {
	case strings.Contains(l, "ipad"), strings.Contains(l, "tablet"), strings.Contains(l, "android") && !strings.Contains(l, "mobile"):
		return "tablet"
	case strings.Contains(l, "mobi"), strings.Contains(l, "iphone"), strings.Contains(l, "android"):
		return "mobile"
	}
	return "desktop"
}

// Track records one page view. The visitor id is an HMAC of date+IP+UA that rotates daily; no IP is stored.
func (s *Service) Track(path, referrer, ip, ua string) error {
	if ua == "" || botRe.MatchString(ua) {
		return nil
	}
	if !pathRe.MatchString(path) {
		return ErrBadPath
	}
	ref := strings.ToLower(strings.TrimSpace(referrer))
	if !hostRe.MatchString(ref) {
		ref = ""
	}
	now := time.Now()
	m := hmac.New(sha256.New, hashKey())
	m.Write([]byte(now.Format("2006-01-02") + "|" + ip + "|" + ua))
	return s.repo.AddView(&model.PageView{
		Path: path, Visitor: hex.EncodeToString(m.Sum(nil)[:8]), Referrer: ref, Device: deviceOf(ua), CreatedAt: now,
	})
}

func (s *Service) Stats(days int) (model.StatsView, error) { return s.repo.Stats(days) }
