package service

import (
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
	// Stored as plain text: React escapes it on display and the notification email is plain text.
	m := &model.ContactMessage{Name: strings.TrimSpace(name), Email: strings.TrimSpace(email), Message: strings.TrimSpace(msg), IP: ip}
	if err := s.repo.SaveMessage(m); err != nil {
		return err
	}
	go s.notifyContact(*m)
	return nil
}
