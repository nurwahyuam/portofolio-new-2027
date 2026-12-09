package repository

import (
	"portfolio/backend/internal/model"

	"gorm.io/gorm"
)

type Repository struct{ db *gorm.DB }

func New(db *gorm.DB) *Repository { return &Repository{db} }

func (r *Repository) Profile() (model.Profile, error) {
	var p model.Profile
	return p, r.db.First(&p).Error
}

func (r *Repository) SocialLinks() ([]model.SocialLink, error) {
	out := []model.SocialLink{}
	return out, r.db.Order("sort_order, id").Find(&out).Error
}

func (r *Repository) Projects() ([]model.Project, error) {
	out := []model.Project{}
	return out, r.db.Preload("Technologies").Order("sort_order, id").Find(&out).Error
}

func (r *Repository) ProjectBySlug(slug string) (model.Project, error) {
	var p model.Project
	return p, r.db.Preload("Technologies").Where("slug = ?", slug).First(&p).Error
}

func (r *Repository) Skills() ([]model.Skill, error) {
	out := []model.Skill{}
	return out, r.db.Order("category, sort_order, id").Find(&out).Error
}

func (r *Repository) Experiences() ([]model.Experience, error) {
	out := []model.Experience{}
	return out, r.db.Order("sort_order, id").Find(&out).Error
}

func (r *Repository) SaveMessage(m *model.ContactMessage) error { return r.db.Create(m).Error }
