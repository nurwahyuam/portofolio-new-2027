package handler

import (
	"errors"
	"net/http"
	"strings"
	"time"

	"portfolio/backend/internal/model"

	"github.com/gin-gonic/gin"
)

type postReq struct {
	Slug      string   `json:"slug" binding:"required,max=120"`
	Title     string   `json:"title" binding:"required,max=200"`
	Excerpt   string   `json:"excerpt" binding:"max=400"`
	Content   string   `json:"content" binding:"required,max=100000"`
	CoverURL  string   `json:"coverUrl" binding:"max=255"`
	Tags      []string `json:"tags" binding:"max=10,dive,max=30"`
	Published bool     `json:"published"`
}

func buildPost(r postReq) (any, error) {
	r.Slug = strings.TrimSpace(r.Slug)
	if !slugRe.MatchString(r.Slug) {
		return nil, errors.New("Slug hanya huruf kecil, angka, dan tanda hubung (contoh: belajar-golang)")
	}
	if err := safeURL(r.CoverURL, true); err != nil {
		return nil, err
	}
	seen := map[string]bool{}
	tags := []string{}
	for _, t := range r.Tags {
		t = strings.TrimSpace(strings.ReplaceAll(t, ",", " "))
		if k := strings.ToLower(t); t != "" && !seen[k] {
			seen[k] = true
			tags = append(tags, t)
		}
	}
	return &model.Post{Slug: r.Slug, Title: strings.TrimSpace(r.Title), Excerpt: r.Excerpt, Content: r.Content,
		CoverURL: r.CoverURL, Tags: strings.Join(tags, ","), Published: r.Published, UpdatedAt: time.Now()}, nil
}

func (a *Admin) registerPosts(p *gin.RouterGroup) {
	g := p.Group("", func(c *gin.Context) { // cap article payloads at 512 KB
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 512<<10)
		c.Next()
	})
	g.GET("/posts", func(c *gin.Context) { v, err := a.svc.AllPosts(); reply(c, v, err) })
	crud(a, g, "/posts", &model.Post{}, buildPost)
}
