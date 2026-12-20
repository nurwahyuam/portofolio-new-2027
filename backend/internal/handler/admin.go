package handler

import (
	"crypto/sha256"
	"crypto/subtle"
	"errors"
	"regexp"
	"strconv"
	"strings"
	"time"

	"portfolio/backend/internal/config"
	"portfolio/backend/internal/middleware"
	"portfolio/backend/internal/model"
	"portfolio/backend/internal/service"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
	"github.com/golang-jwt/jwt/v5"
)

type Admin struct {
	svc *service.Service
	cfg config.Config
}

func NewAdmin(s *service.Service, cfg config.Config) *Admin { return &Admin{s, cfg} }

// ---- request shapes (validation) ----

type loginReq struct {
	Username string `json:"username" binding:"required,max=100"`
	Password string `json:"password" binding:"required,max=200"`
}
type profileReq struct {
	FullName             string `json:"fullName" binding:"required,max=150"`
	Headline             string `json:"headline" binding:"max=255"`
	Summary              string `json:"summary" binding:"max=500"`
	About                string `json:"about" binding:"max=2000"`
	Email                string `json:"email" binding:"omitempty,email,max=254"`
	AvatarURL            string `json:"avatarUrl" binding:"max=255"`
	EducationDegree      string `json:"educationDegree" binding:"max=150"`
	EducationInstitution string `json:"educationInstitution" binding:"max=150"`
	EducationGPA         string `json:"educationGpa" binding:"max=20"`
}
type socialReq struct {
	Platform  string `json:"platform" binding:"required,max=50"`
	URL       string `json:"url" binding:"required,max=255"`
	SortOrder int    `json:"sortOrder"`
}
type projectReq struct {
	Slug         string   `json:"slug" binding:"required,max=100"`
	Title        string   `json:"title" binding:"required,max=150"`
	Category     string   `json:"category" binding:"max=150"`
	Description  string   `json:"description" binding:"max=500"`
	Details      string   `json:"details" binding:"max=2000"`
	ThumbnailURL string   `json:"thumbnailUrl" binding:"max=255"`
	GithubURL    string   `json:"githubUrl" binding:"max=255"`
	LiveURL      string   `json:"liveUrl" binding:"max=255"`
	SortOrder    int      `json:"sortOrder"`
	Technologies []string `json:"technologies" binding:"max=20,dive,max=80"`
}
type skillReq struct {
	Category  string `json:"category" binding:"required,max=80"`
	Name      string `json:"name" binding:"required,max=80"`
	SortOrder int    `json:"sortOrder"`
}
type expReq struct {
	Kind         string `json:"kind" binding:"required,max=50"`
	Title        string `json:"title" binding:"required,max=150"`
	Organization string `json:"organization" binding:"max=150"`
	Period       string `json:"period" binding:"max=50"`
	Description  string `json:"description" binding:"max=1000"`
	SortOrder    int    `json:"sortOrder"`
}

// ---- helpers ----

var slugRe = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// safeURL blocks javascript:/data: links. rel allows site-relative paths like /images/a.png.
func safeURL(s string, rel bool) error {
	if s == "" || strings.HasPrefix(s, "https://") || strings.HasPrefix(s, "http://") ||
		(rel && strings.HasPrefix(s, "/") && !strings.HasPrefix(s, "//")) {
		return nil
	}
	return errors.New("URL harus diawali http:// atau https:// (gambar boleh diawali /)")
}

func invalid(c *gin.Context, err error) {
	msg := "Format data tidak valid"
	var ve validator.ValidationErrors
	if errors.As(err, &ve) {
		names := make([]string, 0, len(ve))
		for _, e := range ve {
			names = append(names, e.Field())
		}
		msg = "Isian tidak valid: " + strings.Join(names, ", ")
	}
	c.JSON(422, gin.H{"error": msg})
}

func adminFail(c *gin.Context, err error) {
	if strings.Contains(err.Error(), "Duplicate entry") {
		c.JSON(409, gin.H{"error": "Data sudah ada (slug atau nama kembar)"})
		return
	}
	fail(c, err)
}

func paramID(c *gin.Context) (uint, bool) {
	n, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil || n == 0 {
		c.JSON(400, gin.H{"error": "invalid id"})
		return 0, false
	}
	return uint(n), true
}

func eq(a, b string) bool {
	x, y := sha256.Sum256([]byte(a)), sha256.Sum256([]byte(b))
	return subtle.ConstantTimeCompare(x[:], y[:]) == 1
}

func save[R any](a *Admin, c *gin.Context, id uint, build func(R) (any, error)) {
	var r R
	if err := c.ShouldBindJSON(&r); err != nil {
		invalid(c, err)
		return
	}
	v, err := build(r)
	if err != nil {
		c.JSON(422, gin.H{"error": err.Error()})
		return
	}
	err = a.trackMedia(func() error {
		if id == 0 {
			return a.svc.Create(v)
		}
		return a.svc.Replace(v, id)
	})
	if err != nil {
		adminFail(c, err)
		return
	}
	c.JSON(200, gin.H{"data": "saved"})
}

func remove(a *Admin, g *gin.RouterGroup, path string, table any) {
	g.DELETE(path+"/:id", func(c *gin.Context) {
		id, ok := paramID(c)
		if !ok {
			return
		}
		if err := a.trackMedia(func() error { return a.svc.Delete(table, id) }); err != nil {
			adminFail(c, err)
			return
		}
		c.Status(204)
	})
}

func crud[R any](a *Admin, g *gin.RouterGroup, path string, table any, build func(R) (any, error)) {
	g.POST(path, func(c *gin.Context) { save(a, c, 0, build) })
	g.PUT(path+"/:id", func(c *gin.Context) {
		if id, ok := paramID(c); ok {
			save(a, c, id, build)
		}
	})
	remove(a, g, path, table)
}

// ---- builders ----

func buildProfile(r profileReq) (any, error) {
	if err := safeURL(r.AvatarURL, true); err != nil {
		return nil, err
	}
	return &model.Profile{FullName: r.FullName, Headline: r.Headline, Summary: r.Summary, About: r.About, Email: r.Email,
		AvatarURL: r.AvatarURL, EducationDegree: r.EducationDegree, EducationInstitution: r.EducationInstitution,
		EducationGPA: r.EducationGPA}, nil
}

func buildSocial(r socialReq) (any, error) {
	if r.URL == "" || safeURL(r.URL, false) != nil {
		return nil, errors.New("URL harus diawali http:// atau https://")
	}
	return &model.SocialLink{Platform: r.Platform, URL: r.URL, SortOrder: r.SortOrder}, nil
}

func buildProject(r projectReq) (any, error) {
	r.Slug = strings.TrimSpace(r.Slug)
	if !slugRe.MatchString(r.Slug) {
		return nil, errors.New("Slug hanya huruf kecil, angka, dan tanda hubung (contoh: farmacare)")
	}
	for i, u := range []string{r.GithubURL, r.LiveURL, r.ThumbnailURL} {
		if err := safeURL(u, i == 2); err != nil {
			return nil, err
		}
	}
	techs := make([]model.Technology, len(r.Technologies))
	for i, n := range r.Technologies {
		techs[i] = model.Technology{Name: n}
	}
	return &model.Project{Slug: r.Slug, Title: r.Title, Category: r.Category, Description: r.Description,
		Details: r.Details, ThumbnailURL: r.ThumbnailURL, GithubURL: r.GithubURL, LiveURL: r.LiveURL,
		SortOrder: r.SortOrder, Technologies: techs}, nil
}

func buildSkill(r skillReq) (any, error) {
	return &model.Skill{Category: r.Category, Name: r.Name, SortOrder: r.SortOrder}, nil
}

func buildExp(r expReq) (any, error) {
	return &model.Experience{Kind: r.Kind, Title: r.Title, Organization: r.Organization, Period: r.Period,
		Description: r.Description, SortOrder: r.SortOrder}, nil
}

// ---- routes ----

func (a *Admin) Register(v1 *gin.RouterGroup) {
	g := v1.Group("/admin")
	g.POST("/login", middleware.RateLimit(0.2, 5), a.login)

	p := g.Group("", middleware.Auth([]byte(a.cfg.JWTSecret)))
	p.GET("/me", func(c *gin.Context) { c.JSON(200, gin.H{"data": "ok"}) })
	p.PUT("/profile", func(c *gin.Context) { save(a, c, 1, buildProfile) })
	crud(a, p, "/social-links", &model.SocialLink{}, buildSocial)
	crud(a, p, "/projects", &model.Project{}, buildProject)
	crud(a, p, "/skills", &model.Skill{}, buildSkill)
	crud(a, p, "/experiences", &model.Experience{}, buildExp)
	p.GET("/messages", func(c *gin.Context) { v, err := a.svc.Messages(); reply(c, v, err) })
	remove(a, p, "/messages", &model.ContactMessage{})
	a.registerPosts(p)
	a.registerStats(p)
	a.registerUploads(p)
	a.registerMedia(p)
	a.registerMail(p)
}

func (a *Admin) login(c *gin.Context) {
	var r loginReq
	if err := c.ShouldBindJSON(&r); err != nil {
		invalid(c, err)
		return
	}
	okUser, okPass := eq(r.Username, a.cfg.AdminUsername), eq(r.Password, a.cfg.AdminPassword)
	if !(okUser && okPass) {
		c.JSON(401, gin.H{"error": "Username atau password salah"})
		return
	}
	now := time.Now()
	tok, err := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject: r.Username, IssuedAt: jwt.NewNumericDate(now), ExpiresAt: jwt.NewNumericDate(now.Add(12 * time.Hour)),
	}).SignedString([]byte(a.cfg.JWTSecret))
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(200, gin.H{"data": gin.H{"token": tok}})
}
