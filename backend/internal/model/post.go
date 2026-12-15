package model

import (
	"strings"
	"time"

	"gorm.io/gorm"
)

// Post is a blog article. Content is Markdown; Tags is stored comma-separated.
type Post struct {
	ID        uint      `json:"id"`
	Slug      string    `json:"slug"`
	Title     string    `json:"title"`
	Excerpt   string    `json:"excerpt"`
	Content   string    `json:"content,omitempty"`
	CoverURL  string    `json:"coverUrl"`
	Tags      string    `json:"-"`
	TagList   []string  `json:"tags" gorm:"-"`
	Published bool      `json:"published"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

func (p *Post) AfterFind(*gorm.DB) error {
	p.TagList = []string{}
	for _, t := range strings.Split(p.Tags, ",") {
		if t = strings.TrimSpace(t); t != "" {
			p.TagList = append(p.TagList, t)
		}
	}
	return nil
}
