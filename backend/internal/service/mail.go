package service

import (
	"crypto/tls"
	"encoding/base64"
	"errors"
	"fmt"
	"log/slog"
	"mime"
	"net"
	"net/mail"
	"net/smtp"
	"os"
	"strings"
	"sync"
	"time"

	"portfolio/backend/internal/model"
)

// Email notification for new contact messages. Configured only through environment variables
// (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, NOTIFY_EMAIL); when unset, nothing is sent.

type MailStatus struct {
	Enabled bool   `json:"enabled"`
	Host    string `json:"host"`
	To      string `json:"to"`
	Reason  string `json:"reason"`
}

type smtpConf struct{ host, port, user, pass, from string }

func loadSMTP() (smtpConf, bool) {
	c := smtpConf{
		host: strings.TrimSpace(os.Getenv("SMTP_HOST")),
		port: strings.TrimSpace(os.Getenv("SMTP_PORT")),
		user: strings.TrimSpace(os.Getenv("SMTP_USER")),
		pass: os.Getenv("SMTP_PASS"),
		from: strings.TrimSpace(os.Getenv("SMTP_FROM")),
	}
	if c.port == "" {
		c.port = "587"
	}
	if c.from == "" {
		c.from = c.user
	}
	return c, c.host != "" && c.from != ""
}

// notifyTo prefers NOTIFY_EMAIL and falls back to the email on the profile.
func (s *Service) notifyTo() string {
	if to := strings.TrimSpace(os.Getenv("NOTIFY_EMAIL")); to != "" {
		return to
	}
	if p, err := s.repo.Profile(); err == nil {
		return strings.TrimSpace(p.Email)
	}
	return ""
}

func (s *Service) MailStatus() MailStatus {
	c, ok := loadSMTP()
	to := s.notifyTo()
	switch {
	case !ok:
		return MailStatus{Reason: "SMTP belum diatur: isi SMTP_HOST, SMTP_USER, dan SMTP_PASS di backend/.env lalu restart backend."}
	case to == "":
		return MailStatus{Host: c.host, Reason: "Alamat tujuan belum ada: isi email di tab Profil atau NOTIFY_EMAIL di backend/.env."}
	}
	return MailStatus{Enabled: true, Host: c.host, To: to}
}

func (s *Service) SendTestMail() error {
	c, ok := loadSMTP()
	if !ok {
		return errors.New("SMTP belum diatur")
	}
	to := s.notifyTo()
	if to == "" {
		return errors.New("alamat tujuan belum ada")
	}
	return sendMail(c, to, "", "[Asisten Portfolio] Email uji", "Jika Anda membaca ini, notifikasi email dari form kontak sudah berfungsi.\n")
}

var (
	mailMu   sync.Mutex
	mailSent []time.Time
)

// allowMail caps notifications at 20 per hour so a flood of messages cannot flood the inbox or get the SMTP account blocked.
func allowMail() bool {
	mailMu.Lock()
	defer mailMu.Unlock()
	cut := time.Now().Add(-time.Hour)
	kept := mailSent[:0]
	for _, t := range mailSent {
		if t.After(cut) {
			kept = append(kept, t)
		}
	}
	mailSent = kept
	if len(mailSent) >= 20 {
		return false
	}
	mailSent = append(mailSent, time.Now())
	return true
}

// notifyContact is best effort: it never blocks or fails the visitor's request, and the message is already saved.
func (s *Service) notifyContact(m model.ContactMessage) {
	defer func() {
		if r := recover(); r != nil {
			slog.Error("contact notification panicked", "err", r)
		}
	}()
	c, ok := loadSMTP()
	if !ok {
		return
	}
	to := s.notifyTo()
	if to == "" {
		return
	}
	if !allowMail() {
		slog.Warn("contact notification skipped: hourly limit reached")
		return
	}
	body := fmt.Sprintf("Pesan baru dari form kontak portfolio.\n\nNama  : %s\nEmail : %s\nWaktu : %s\n\nPesan:\n%s\n\n--\nBalas email ini untuk menjawab (Reply-To sudah diarahkan ke email pengirim).\nSemua pesan tersimpan di halaman admin, tab Pesan.\n",
		m.Name, m.Email, m.CreatedAt.Format("02 Jan 2006 15:04 MST"), m.Message)
	if err := sendMail(c, to, m.Email, "[Asisten Portfolio] Pesan baru dari "+m.Name, body); err != nil {
		slog.Warn("contact notification failed", "err", err)
	}
}

var oneLine = strings.NewReplacer("\r", " ", "\n", " ")

func wrap76(s string) string {
	var b strings.Builder
	for len(s) > 76 {
		b.WriteString(s[:76])
		b.WriteString("\r\n")
		s = s[76:]
	}
	b.WriteString(s)
	return b.String()
}

// sendMail speaks SMTP directly with timeouts. TLS is mandatory: implicit TLS on port 465, STARTTLS otherwise.
func sendMail(c smtpConf, to, replyTo, subject, body string) error {
	fromAddr, err := mail.ParseAddress(c.from)
	if err != nil {
		return fmt.Errorf("SMTP_FROM tidak valid: %w", err)
	}
	toAddr, err := mail.ParseAddress(to)
	if err != nil {
		return fmt.Errorf("alamat tujuan tidak valid: %w", err)
	}

	headers := []string{
		"From: " + (&mail.Address{Name: "Portfolio", Address: fromAddr.Address}).String(),
		"To: " + toAddr.String(),
		"Subject: " + mime.QEncoding.Encode("utf-8", oneLine.Replace(subject)),
		"Date: " + time.Now().Format(time.RFC1123Z),
		"MIME-Version: 1.0",
		`Content-Type: text/plain; charset="utf-8"`,
		"Content-Transfer-Encoding: base64",
	}
	if replyTo != "" {
		if ra, err := mail.ParseAddress(replyTo); err == nil {
			headers = append(headers, "Reply-To: "+ra.String())
		}
	}
	msg := strings.Join(headers, "\r\n") + "\r\n\r\n" + wrap76(base64.StdEncoding.EncodeToString([]byte(body))) + "\r\n"

	addr := net.JoinHostPort(c.host, c.port)
	d := net.Dialer{Timeout: 10 * time.Second}
	tlsCfg := &tls.Config{ServerName: c.host, MinVersion: tls.VersionTLS12}
	var conn net.Conn
	if c.port == "465" {
		conn, err = tls.DialWithDialer(&d, "tcp", addr, tlsCfg)
	} else {
		conn, err = d.Dial("tcp", addr)
	}
	if err != nil {
		return err
	}
	_ = conn.SetDeadline(time.Now().Add(25 * time.Second))
	cl, err := smtp.NewClient(conn, c.host)
	if err != nil {
		conn.Close()
		return err
	}
	defer cl.Close()

	if c.port != "465" {
		if ok, _ := cl.Extension("STARTTLS"); !ok {
			return errors.New("server SMTP tidak mendukung STARTTLS (gunakan port 587 atau 465)")
		}
		if err := cl.StartTLS(tlsCfg); err != nil {
			return err
		}
	}
	if c.user != "" {
		if err := cl.Auth(smtp.PlainAuth("", c.user, c.pass, c.host)); err != nil {
			return err
		}
	}
	if err := cl.Mail(fromAddr.Address); err != nil {
		return err
	}
	if err := cl.Rcpt(toAddr.Address); err != nil {
		return err
	}
	w, err := cl.Data()
	if err != nil {
		return err
	}
	if _, err := w.Write([]byte(msg)); err != nil {
		return err
	}
	if err := w.Close(); err != nil {
		return err
	}
	return cl.Quit()
}
