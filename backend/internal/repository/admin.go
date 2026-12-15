package repository

import (
	"strings"

	"portfolio/backend/internal/model"

	"gorm.io/gorm"
)

func resolveTechs(tx *gorm.DB, p *model.Project) error {
	seen := map[string]bool{}
	out := make([]model.Technology, 0, len(p.Technologies))
	for _, t := range p.Technologies {
		n := strings.TrimSpace(t.Name)
		if n == "" || seen[strings.ToLower(n)] {
			continue
		}
		seen[strings.ToLower(n)] = true
		var rec model.Technology
		if err := tx.Where(model.Technology{Name: n}).FirstOrCreate(&rec).Error; err != nil {
			return err
		}
		out = append(out, rec)
	}
	p.Technologies = out
	return nil
}

func (r *Repository) Create(v any) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		if p, ok := v.(*model.Project); ok {
			if err := resolveTechs(tx, p); err != nil {
				return err
			}
		}
		return tx.Create(v).Error
	})
}

func (r *Repository) Replace(v any, id uint) error {
	return r.db.Transaction(func(tx *gorm.DB) error {
		p, isProject := v.(*model.Project)
		if isProject {
			if err := resolveTechs(tx, p); err != nil {
				return err
			}
		}
		if err := tx.Model(v).Where("id = ?", id).Select("*").Omit("id", "Technologies", "CreatedAt").Updates(v).Error; err != nil {
			return err
		}
		if isProject {
			p.ID = id
			return tx.Model(p).Association("Technologies").Replace(p.Technologies)
		}
		return nil
	})
}

func (r *Repository) Delete(table any, id uint) error { return r.db.Delete(table, id).Error }

func (r *Repository) Messages() ([]model.ContactMessage, error) {
	out := []model.ContactMessage{}
	return out, r.db.Order("created_at DESC, id DESC").Find(&out).Error
}
