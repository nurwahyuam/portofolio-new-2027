package service

import (
	"html"
	"strings"

	"portfolio/backend/internal/model"
	"portfolio/backend/internal/repository"
)

type Service struct{ repo *repository.Repository }

func New(r *repository.Repository) *Service { return &Service{r} }

type ProfileView struct {
	model.Profile
	SocialLinks []model.SocialLink `json:"socialLinks"`
}

func (s *Service) Profile() (ProfileView, error) {
	p, err := s.repo.Profile()
	if err != nil {
		return ProfileView{}, err
	}
	l, err := s.repo.SocialLinks()
	return ProfileView{p, l}, err
}

func (s *Service) Projects() ([]model.Project, error)         { return s.repo.Projects() }
func (s *Service) Project(slug string) (model.Project, error) { return s.repo.ProjectBySlug(slug) }
func (s *Service) Skills() ([]model.Skill, error)             { return s.repo.Skills() }
func (s *Service) Experiences() ([]model.Experience, error)   { return s.repo.Experiences() }

func (s *Service) SubmitContact(name, email, msg, ip string) error {
	clean := func(v string) string { return html.EscapeString(strings.TrimSpace(v)) }
	return s.repo.SaveMessage(&model.ContactMessage{Name: clean(name), Email: clean(email), Message: clean(msg), IP: ip})
}
