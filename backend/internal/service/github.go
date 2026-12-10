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

type GithubEvent struct {
	Type      string    `json:"type"`
	Text      string    `json:"text"`
	Repo      string    `json:"repo"`
	URL       string    `json:"url"`
	CreatedAt time.Time `json:"createdAt"`
}

type GithubView struct {
	Username   string        `json:"username"`
	ProfileURL string        `json:"profileUrl"`
	Total      int           `json:"total"`
	Days       []GithubDay   `json:"days"`
	Events     []GithubEvent `json:"events"`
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

// GitHub returns contribution calendar + recent public activity, cached for 30 minutes.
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

func getJSON(rawURL string, out any) error {
	req, err := http.NewRequest(http.MethodGet, rawURL, nil)
	if err != nil {
		return err
	}
	req.Header.Set("User-Agent", "portfolio-backend")
	req.Header.Set("Accept", "application/json")
	if tok := os.Getenv("GITHUB_TOKEN"); tok != "" && req.URL.Host == "api.github.com" {
		req.Header.Set("Authorization", "Bearer "+tok)
	}
	res, err := ghClient.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("upstream %s returned %d", req.URL.Host, res.StatusCode)
	}
	return json.NewDecoder(io.LimitReader(res.Body, 4<<20)).Decode(out)
}

func fetchGithub(user string) (GithubView, error) {
	v := GithubView{Username: user, ProfileURL: "https://github.com/" + user, Days: []GithubDay{}, Events: []GithubEvent{}}

	var cal struct {
		Contributions []GithubDay `json:"contributions"`
	}
	errCal := getJSON("https://github-contributions-api.jogruber.de/v4/"+user+"?y=last", &cal)
	if errCal == nil {
		v.Days = cal.Contributions
		for _, d := range v.Days {
			v.Total += d.Count
		}
	}

	var evs []struct {
		Type string `json:"type"`
		Repo struct {
			Name string `json:"name"`
		} `json:"repo"`
		Payload struct {
			Size    int    `json:"size"`
			Action  string `json:"action"`
			RefType string `json:"ref_type"`
		} `json:"payload"`
		CreatedAt time.Time `json:"created_at"`
	}
	errEv := getJSON("https://api.github.com/users/"+user+"/events/public?per_page=30", &evs)
	if errEv == nil {
		for _, e := range evs {
			txt := describe(e.Type, e.Payload.Action, e.Payload.RefType, e.Payload.Size)
			if txt == "" || e.Repo.Name == "" {
				continue
			}
			v.Events = append(v.Events, GithubEvent{Type: e.Type, Text: txt, Repo: e.Repo.Name,
				URL: "https://github.com/" + e.Repo.Name, CreatedAt: e.CreatedAt})
			if len(v.Events) == 8 {
				break
			}
		}
	}
	if errCal != nil && errEv != nil {
		return GithubView{}, fmt.Errorf("github fetch failed: %v; %v", errCal, errEv)
	}
	return v, nil
}

func upper1(s, def string) string {
	if s == "" {
		return def
	}
	return strings.ToUpper(s[:1]) + s[1:]
}

func describe(typ, action, refType string, size int) string {
	switch typ {
	case "PushEvent":
		if size > 0 {
			p := "s"
			if size == 1 {
				p = ""
			}
			return fmt.Sprintf("Pushed %d commit%s to", size, p)
		}
		return "Pushed to"
	case "CreateEvent":
		if refType == "" {
			refType = "repository"
		}
		return "Created " + refType + " in"
	case "PullRequestEvent":
		return upper1(action, "Updated") + " a pull request in"
	case "PullRequestReviewEvent":
		return "Reviewed a pull request in"
	case "IssuesEvent":
		return upper1(action, "Updated") + " an issue in"
	case "IssueCommentEvent", "CommitCommentEvent":
		return "Commented in"
	case "WatchEvent":
		return "Starred"
	case "ForkEvent":
		return "Forked"
	case "ReleaseEvent":
		return "Published a release in"
	case "PublicEvent":
		return "Made public"
	}
	return ""
}
