package service

import "portfolio/backend/internal/model"

func (s *Service) Create(v any) error                        { return s.repo.Create(v) }
func (s *Service) Replace(v any, id uint) error              { return s.repo.Replace(v, id) }
func (s *Service) Delete(table any, id uint) error           { return s.repo.Delete(table, id) }
func (s *Service) Messages() ([]model.ContactMessage, error) { return s.repo.Messages() }
