package handler

import (
	"errors"
	"io"
	"net/http"

	"github.com/cloudinary/cloudinary-go/v2"
	"github.com/cloudinary/cloudinary-go/v2/api/uploader"
	"github.com/gin-gonic/gin"
)

const maxUpload = 4 << 20 // 4 MB, di bawah batas body Vercel

// The type is detected from the file content (never from the client-supplied name or header).
// SVG is intentionally not allowed because it can carry scripts.
var imageExt = map[string]string{"image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp"}

func (a *Admin) registerUploads(p *gin.RouterGroup) {
	p.POST("/uploads", func(c *gin.Context) {
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxUpload+(1<<20))
		fh, err := c.FormFile("file")
		if err != nil || fh.Size > maxUpload {
			c.JSON(422, gin.H{"error": "File tidak ditemukan atau lebih dari 4 MB"})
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
		_, ok := imageExt[http.DetectContentType(head[:n])]
		if !ok {
			c.JSON(422, gin.H{"error": "Format harus JPG, PNG, GIF, atau WebP"})
			return
		}
		if _, err := src.Seek(0, io.SeekStart); err != nil {
			fail(c, err)
			return
		}

		cld, err := cloudinary.New() // membaca CLOUDINARY_URL
		if err != nil {
			fail(c, err)
			return
		}
		res, err := cld.Upload.Upload(c.Request.Context(), src, uploader.UploadParams{Folder: "portfolio"})
		if err == nil && res.SecureURL == "" {
			err = errors.New("cloudinary: " + res.Error.Message)
		}
		if err != nil {
			fail(c, err)
			return
		}
		c.JSON(200, gin.H{"data": gin.H{"url": res.SecureURL, "name": res.PublicID}})
	})
}
