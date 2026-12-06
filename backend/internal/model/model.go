package model

import "time"

type Profile struct {
	ID                   uint   `json:"id"`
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
	ID        uint   `json:"id"`
	Platform  string `json:"platform"`
	URL       string `json:"url"`
	SortOrder int    `json:"sortOrder"`
}

type Technology struct {
	ID   uint   `json:"id"`
	Name string `json:"name"`
}

type Project struct {
	ID           uint         `json:"id"`
	Slug         string       `json:"slug"`
	Title        string       `json:"title"`
	Category     string       `json:"category"`
	Description  string       `json:"description"`
	Details      string       `json:"details"`
	ThumbnailURL string       `json:"thumbnailUrl"`
	GithubURL    string       `json:"githubUrl"`
	LiveURL      string       `json:"liveUrl"`
	SortOrder    int          `json:"sortOrder"`
	Technologies []Technology `json:"technologies" gorm:"many2many:project_technologies"`
}

type Skill struct {
	ID        uint   `json:"id"`
	Category  string `json:"category"`
	Name      string `json:"name"`
	SortOrder int    `json:"sortOrder"`
}

type Experience struct {
	ID           uint   `json:"id"`
	Kind         string `json:"kind"`
	Title        string `json:"title"`
	Organization string `json:"organization"`
	Period       string `json:"period"`
	Description  string `json:"description"`
	SortOrder    int    `json:"sortOrder"`
}

type ContactMessage struct {
	ID        uint      `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Message   string    `json:"message"`
	IP        string    `json:"ip"`
	CreatedAt time.Time `json:"createdAt"`
}
