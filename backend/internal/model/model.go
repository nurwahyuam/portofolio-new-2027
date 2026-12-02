package model

import "time"

type Profile struct {
	ID                   uint   `json:"-"`
	FullName             string `json:"fullName"`
	Headline             string `json:"headline"`
	Summary              string `json:"summary"`
	About                string `json:"about"`
	Email                string `json:"email"`
	AvatarURL            string `json:"avatarUrl"`
	EducationDegree      string `json:"educationDegree"`
	EducationInstitution string `json:"educationInstitution"`
	EducationGPA         string `json:"educationGpa"`
}

type SocialLink struct {
	ID        uint   `json:"-"`
	Platform  string `json:"platform"`
	URL       string `json:"url"`
	SortOrder int    `json:"-"`
}

type Technology struct {
	ID   uint   `json:"-"`
	Name string `json:"name"`
}

type Project struct {
	ID           uint         `json:"-"`
	Slug         string       `json:"slug"`
	Title        string       `json:"title"`
	Category     string       `json:"category"`
	Description  string       `json:"description"`
	Details      string       `json:"details"`
	ThumbnailURL string       `json:"thumbnailUrl"`
	GithubURL    string       `json:"githubUrl"`
	LiveURL      string       `json:"liveUrl"`
	SortOrder    int          `json:"-"`
	Technologies []Technology `json:"technologies" gorm:"many2many:project_technologies"`
}

type Skill struct {
	ID        uint   `json:"-"`
	Category  string `json:"category"`
	Name      string `json:"name"`
	SortOrder int    `json:"-"`
}

type Experience struct {
	ID           uint   `json:"-"`
	Kind         string `json:"kind"`
	Title        string `json:"title"`
	Organization string `json:"organization"`
	Period       string `json:"period"`
	Description  string `json:"description"`
	SortOrder    int    `json:"-"`
}

type ContactMessage struct {
	ID        uint
	Name      string
	Email     string
	Message   string
	IP        string
	CreatedAt time.Time
}
