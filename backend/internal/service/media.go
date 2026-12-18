package service

import (
	"errors"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

// Only files named like the uploader generates them are ever listed or removed.
var mediaName = regexp.MustCompile(`^[a-f0-9]{32}\.(?:jpg|png|gif|webp)$`)

var ErrBadMedia = errors.New("invalid media name")

type MediaInUseError struct{ UsedBy []string }

func (e *MediaInUseError) Error() string { return "media is in use: " + strings.Join(e.UsedBy, "; ") }

type MediaFile struct {
	Name       string    `json:"name"`
	URL        string    `json:"url"`
	Size       int64     `json:"size"`
	ModifiedAt time.Time `json:"modifiedAt"`
	Used       bool      `json:"used"`
	UsedBy     []string  `json:"usedBy"`
}

type CleanupResult struct {
	Deleted    int   `json:"deleted"`
	FreedBytes int64 `json:"freedBytes"`
	Skipped    int   `json:"skipped"`
}

func (s *Service) UsedUploads() (map[string][]string, error) { return s.repo.UploadRefs() }

func listMedia(dir string) ([]os.DirEntry, error) {
	entries, err := os.ReadDir(dir)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	return entries, err
}

// Media lists uploaded files with where each one is used.
func (s *Service) Media(dir string) ([]MediaFile, error) {
	refs, err := s.repo.UploadRefs()
	if err != nil {
		return nil, err
	}
	entries, err := listMedia(dir)
	if err != nil {
		return nil, err
	}
	out := []MediaFile{}
	for _, e := range entries {
		if e.IsDir() || !mediaName.MatchString(e.Name()) {
			continue
		}
		info, err := e.Info()
		if err != nil {
			continue
		}
		by := refs[e.Name()]
		if by == nil {
			by = []string{}
		}
		out = append(out, MediaFile{Name: e.Name(), URL: "/uploads/" + e.Name(), Size: info.Size(),
			ModifiedAt: info.ModTime(), Used: len(by) > 0, UsedBy: by})
	}
	sort.Slice(out, func(i, j int) bool { return out[i].ModifiedAt.After(out[j].ModifiedAt) })
	return out, nil
}

// DeleteMedia removes one file, but refuses if anything still references it.
func (s *Service) DeleteMedia(dir, name string) error {
	if !mediaName.MatchString(name) {
		return ErrBadMedia
	}
	refs, err := s.repo.UploadRefs()
	if err != nil {
		return err
	}
	if by := refs[name]; len(by) > 0 {
		return &MediaInUseError{UsedBy: by}
	}
	if err := os.Remove(filepath.Join(dir, name)); err != nil && !errors.Is(err, os.ErrNotExist) {
		return err
	}
	return nil
}

// CleanupMedia removes unreferenced files older than grace. Newer ones are kept because they may be
// uploaded but not saved yet (an article still being written).
func (s *Service) CleanupMedia(dir string, grace time.Duration) (CleanupResult, error) {
	var res CleanupResult
	refs, err := s.repo.UploadRefs()
	if err != nil {
		return res, err
	}
	entries, err := listMedia(dir)
	if err != nil {
		return res, err
	}
	for _, e := range entries {
		if e.IsDir() || !mediaName.MatchString(e.Name()) || len(refs[e.Name()]) > 0 {
			continue
		}
		info, err := e.Info()
		if err != nil {
			continue
		}
		if time.Since(info.ModTime()) < grace {
			res.Skipped++
			continue
		}
		if err := os.Remove(filepath.Join(dir, e.Name())); err != nil {
			continue
		}
		res.Deleted++
		res.FreedBytes += info.Size()
	}
	return res, nil
}

// RemoveDropped deletes files that were referenced before a change and are referenced nowhere after it.
func (s *Service) RemoveDropped(dir string, before, after map[string][]string) {
	for name := range before {
		if len(after[name]) == 0 && mediaName.MatchString(name) {
			_ = os.Remove(filepath.Join(dir, name))
		}
	}
}
