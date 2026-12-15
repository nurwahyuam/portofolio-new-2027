package service

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
	"sync"
	"time"
)

var ErrNoGithub = errors.New("github username not configured")

type GithubDay struct {
	Date  string `json:"date"`
	Count int    `json:"count"`
	Level int    `json:"level"`
}

type GithubView struct {
	Username   string      `json:"username"`
	ProfileURL string      `json:"profileUrl"`
	Total      int         `json:"total"`
	Days       []GithubDay `json:"days"`
}

type ghEntry struct {
	v  GithubView
	at time.Time
}

const ghTTL = 30 * time.Minute

var (
	ghMu     sync.Mutex
	ghCache  = map[string]ghEntry{}
	ghUser   = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9-]{0,38}$`)
	ghClient = &http.Client{Timeout: 8 * time.Second}
)

// githubUsername prefers GITHUB_USERNAME, otherwise reads it from the "GitHub" social link.
func (s *Service) githubUsername() string {
	if u := strings.TrimSpace(os.Getenv("GITHUB_USERNAME")); ghUser.MatchString(u) {
		return u
	}
	links, err := s.repo.SocialLinks()
	if err != nil {
		return ""
	}
	for _, l := range links {
		if !strings.EqualFold(strings.TrimSpace(l.Platform), "github") {
			continue
		}
		u, err := url.Parse(strings.TrimSpace(l.URL))
		if err != nil || (u.Host != "github.com" && u.Host != "www.github.com") {
			continue
		}
		seg := strings.SplitN(strings.Trim(u.Path, "/"), "/", 2)[0]
		if ghUser.MatchString(seg) {
			return seg
		}
	}
	return ""
}

// GitHub returns the contribution calendar, cached for 30 minutes.
func (s *Service) GitHub() (GithubView, error) {
	user := s.githubUsername()
	if user == "" {
		return GithubView{}, ErrNoGithub
	}
	ghMu.Lock()
	e, ok := ghCache[user]
	ghMu.Unlock()
	if ok && time.Since(e.at) < ghTTL {
		return e.v, nil
	}
	v, err := fetchGithub(user)
	if err != nil {
		if ok {
			return e.v, nil // serve stale data rather than failing
		}
		return GithubView{}, err
	}
	ghMu.Lock()
	ghCache[user] = ghEntry{v, time.Now()}
	ghMu.Unlock()
	return v, nil
}

func fetchGithub(user string) (GithubView, error) {
	req, err := http.NewRequest(http.MethodGet, "https://github-contributions-api.jogruber.de/v4/"+user+"?y=last", nil)
	if err != nil {
		return GithubView{}, err
	}
	req.Header.Set("User-Agent", "portfolio-backend")
	res, err := ghClient.Do(req)
	if err != nil {
		return GithubView{}, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return GithubView{}, fmt.Errorf("contributions api returned %d", res.StatusCode)
	}
	var cal struct {
		Contributions []GithubDay `json:"contributions"`
	}
	if err := json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(&cal); err != nil {
		return GithubView{}, err
	}
	v := GithubView{Username: user, ProfileURL: "https://github.com/" + user, Days: cal.Contributions}
	if v.Days == nil {
		v.Days = []GithubDay{}
	}
	for _, d := range v.Days {
		v.Total += d.Count
	}
	return v, nil
}
