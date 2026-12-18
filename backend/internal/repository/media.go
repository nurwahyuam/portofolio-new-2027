package repository

import (
	"regexp"
	"sort"
)

var uploadRef = regexp.MustCompile(`/uploads/([a-f0-9]{32}\.(?:jpg|png|gif|webp))`)

// UploadRefs maps every uploaded file name to the places that reference it
// (blog cover and content, project image and details, profile photo).
func (r *Repository) UploadRefs() (map[string][]string, error) {
	seen := map[string]map[string]bool{}
	add := func(label, text string) {
		for _, m := range uploadRef.FindAllStringSubmatch(text, -1) {
			if seen[m[1]] == nil {
				seen[m[1]] = map[string]bool{}
			}
			seen[m[1]][label] = true
		}
	}

	var posts []struct{ Title, CoverURL, Content string }
	if err := r.db.Raw("SELECT title, cover_url, content FROM posts").Scan(&posts).Error; err != nil {
		return nil, err
	}
	for _, p := range posts {
		add("Blog · "+p.Title+" (cover)", p.CoverURL)
		add("Blog · "+p.Title+" (isi)", p.Content)
	}

	var projects []struct{ Title, ThumbnailURL, Details, Description string }
	if err := r.db.Raw("SELECT title, thumbnail_url, details, description FROM projects").Scan(&projects).Error; err != nil {
		return nil, err
	}
	for _, p := range projects {
		add("Proyek · "+p.Title+" (gambar utama)", p.ThumbnailURL)
		add("Proyek · "+p.Title+" (detail)", p.Details+"\n"+p.Description)
	}

	var profiles []struct{ AvatarURL, About, Summary string }
	if err := r.db.Raw("SELECT avatar_url, about, summary FROM profiles").Scan(&profiles).Error; err != nil {
		return nil, err
	}
	for _, p := range profiles {
		add("Profil (foto)", p.AvatarURL)
		add("Profil (tentang)", p.About+"\n"+p.Summary)
	}

	out := make(map[string][]string, len(seen))
	for name, set := range seen {
		labels := make([]string, 0, len(set))
		for l := range set {
			labels = append(labels, l)
		}
		sort.Strings(labels)
		out[name] = labels
	}
	return out, nil
}
