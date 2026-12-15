package service

import "portfolio/backend/internal/model"

func (s *Service) Posts() ([]model.Post, error)         { return s.repo.Posts(false) }
func (s *Service) AllPosts() ([]model.Post, error)      { return s.repo.Posts(true) }
func (s *Service) Post(slug string) (model.Post, error) { return s.repo.PostBySlug(slug) }
