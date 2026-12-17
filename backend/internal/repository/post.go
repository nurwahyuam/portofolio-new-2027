package repository

import "portfolio/backend/internal/model"

// Posts lists posts newest first. Public listing: published only, without content.
func (r *Repository) Posts(all bool) ([]model.Post, error) {
	out := []model.Post{}
	q := r.db.Order("created_at DESC, id DESC")
	if !all {
		q = q.Select("id", "slug", "title", "excerpt", "cover_url", "tags", "published", "created_at", "updated_at").
			Where("published = ?", true)
	}
	err := q.Find(&out).Error
	return out, err
}

func (r *Repository) PostBySlug(slug string) (model.Post, error) {
	var p model.Post
	err := r.db.Where("slug = ? AND published = ?", slug, true).First(&p).Error
	return p, err
}
