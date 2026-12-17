package handler

import (
	"crypto/rand"
	"encoding/hex"
	"io"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-gonic/gin"
)

const maxUpload = 5 << 20 // 5 MB

// The type is detected from the file content (never from the client-supplied name or header).
// SVG is intentionally not allowed because it can carry scripts.
var imageExt = map[string]string{"image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp"}

func (a *Admin) registerUploads(p *gin.RouterGroup) {
	p.POST("/uploads", func(c *gin.Context) {
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxUpload+(1<<20))
		fh, err := c.FormFile("file")
		if err != nil || fh.Size > maxUpload {
			c.JSON(422, gin.H{"error": "File tidak ditemukan atau lebih dari 5 MB"})
			return
		}
		src, err := fh.Open()
		if err != nil {
			fail(c, err)
			return
		}
		defer src.Close()

		head := make([]byte, 512)
		n, _ := src.Read(head)
		ext, ok := imageExt[http.DetectContentType(head[:n])]
		if !ok {
			c.JSON(422, gin.H{"error": "Format harus JPG, PNG, GIF, atau WebP"})
			return
		}
		if _, err := src.Seek(0, io.SeekStart); err != nil {
			fail(c, err)
			return
		}

		raw := make([]byte, 16)
		if _, err := rand.Read(raw); err != nil {
			fail(c, err)
			return
		}
		name := hex.EncodeToString(raw) + ext // random name: no path traversal, no collisions
		path := filepath.Join(a.cfg.UploadDir, name)
		dst, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o644)
		if err != nil {
			fail(c, err)
			return
		}
		if _, err := io.Copy(dst, src); err != nil {
			dst.Close()
			os.Remove(path)
			fail(c, err)
			return
		}
		if err := dst.Close(); err != nil {
			fail(c, err)
			return
		}
		c.JSON(200, gin.H{"data": gin.H{"url": "/uploads/" + name, "name": name}})
	})
}
