# Portfolio — Nurwahyu Akbar Maulidy

Website portfolio full-stack dengan frontend dan backend terpisah, lengkap dengan halaman admin untuk mengelola seluruh isinya.

| Bagian | Teknologi |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Motion, Lucide |
| Backend | Go, Gin, GORM, REST API, JWT (khusus admin) |
| Database | MySQL / MariaDB (XAMPP) |

## Fitur

- **Portfolio publik:** Hero, About, Projects (Bento Grid), Skills, Experience, grafik kontribusi GitHub, Blog, dan Contact, dengan tema dark dan light.
- **Blog developer:** artikel Markdown dengan tag, status draft/terbit, dan blok kode.
- **Halaman admin:** kelola seluruh konten, blog, dan pesan masuk (login JWT).
- **Statistik pengunjung:** tanpa cookie dan tanpa menyimpan IP, dilihat di halaman admin.
- **Dua bahasa:** seluruh antarmuka situs publik tersedia dalam bahasa Inggris (bawaan) dan Indonesia, dengan tombol **EN | ID** di navbar. Pilihan disimpan di browser pengunjung. Isi konten dari database (judul, deskripsi proyek, artikel) tampil apa adanya sesuai yang Anda tulis. Panel admin tetap berbahasa Indonesia.
- **Contact modern:** form kontak, tombol WhatsApp (tambahkan sosial media `WhatsApp` dengan URL `https://wa.me/62...` di admin), asisten chat berbasis aturan yang menjawab dari isi portfolio, dan notifikasi email untuk pesan baru.

## Prasyarat

- [Go](https://go.dev/dl/) 1.23 atau lebih baru
- [Node.js](https://nodejs.org/) 20 atau lebih baru
- [XAMPP](https://www.apachefriends.org/) (modul MySQL dan, untuk phpMyAdmin, Apache)

## Struktur Proyek

```
portfolio/
├── .github/
│   ├── workflows/               # CI: ci-backend.yml, ci-frontend.yml
│   ├── ISSUE_TEMPLATE/          # template laporan bug dan usulan fitur
│   ├── dependabot.yml           # pembaruan dependensi otomatis
│   └── PULL_REQUEST_TEMPLATE.md
├── backend/
│   ├── cmd/api/main.go          # entry point, koneksi DB, menjalankan migrasi
│   ├── internal/
│   │   ├── config/              # konfigurasi dari environment variable dan file .env
│   │   ├── handler/             # handler publik dan admin
│   │   ├── service/             # logika bisnis
│   │   ├── repository/          # akses database (GORM)
│   │   ├── model/               # entity dan bentuk JSON
│   │   ├── middleware/          # CORS, security headers, rate limit, JWT
│   │   └── routes/              # definisi endpoint
│   ├── migrations/              # skema dan data awal (001_init ... 004_stats)
│   └── .env.example
├── frontend/
│   ├── public/                  # aset statis (misalnya images/)
│   └── src/                     # components, sections, pages, hooks, services, types
├── docs/
│   └── architecture.md          # arsitektur dan keputusan desain
├── Makefile                     # perintah pengembangan (make help)
├── CONTRIBUTING.md
├── SECURITY.md
└── README.md
```

## Instalasi dan Menjalankan

### 1. Siapkan database

1. Buka XAMPP Control Panel, lalu **Start** modul **MySQL** (dan **Apache** jika ingin memakai phpMyAdmin).
2. Buka `http://localhost/phpmyadmin`, klik **New**, buat database bernama `portfolio` dengan collation `utf8mb4_general_ci`.

Cukup membuat database kosong. Seluruh tabel dan data awal dibuat otomatis oleh backend saat pertama kali berjalan.

### 2. Atur konfigurasi backend

```bash
cd backend
cp .env.example .env
```

Buka `.env`, lalu isi:

```
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password-kuat-anda
JWT_SECRET=teks-acak-minimal-32-karakter
```

Tips membuat `JWT_SECRET`: `openssl rand -hex 32`. Variabel lain (`DATABASE_URL`, `PORT`, `ALLOWED_ORIGIN`) sudah punya nilai bawaan untuk XAMPP, jadi tidak wajib diubah. File `.env` dibaca otomatis dari folder tempat backend dijalankan. Variabel environment yang di-set manual mengalahkan isi `.env`.

### 3. Jalankan backend

```bash
cd backend
go mod tidy
go run ./cmd/api
```

`go mod tidy` cukup dijalankan sekali (atau setiap kali dependensi berubah). Server aktif di `http://localhost:8080`.

### 4. Jalankan frontend

Buka terminal kedua:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Konfigurasi

### Backend (`backend/.env`)

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `PORT` | `8080` | Port server API |
| `DATABASE_URL` | `root:@tcp(127.0.0.1:3306)/portfolio?charset=utf8mb4&parseTime=True&loc=Local` | Koneksi MySQL. Format: `user:password@tcp(host:port)/database?...` |
| `ALLOWED_ORIGIN` | `http://localhost:5173` | Origin frontend yang diizinkan CORS |
| `GIN_MODE` | `debug` | Gunakan `release` untuk produksi |
| `TRUSTED_PROXIES` | kosong | Isi IP reverse proxy (dipisah koma) jika di belakang Nginx atau Cloudflare. Kosong berarti tidak memercayai proxy mana pun |
| `ADMIN_USERNAME` | `admin` | Username login admin |
| `ADMIN_PASSWORD` | kosong | Password admin. Panel admin nonaktif jika kosong |
| `JWT_SECRET` | kosong | Kunci penandatangan token, minimal 32 karakter. Panel admin nonaktif jika kosong atau kurang |
| `UPLOAD_DIR` | `uploads` | Folder gambar unggahan dari admin (relatif terhadap folder tempat backend dijalankan; tidak masuk Git) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | kosong | Opsional. Server SMTP untuk notifikasi email pesan baru (port 587 STARTTLS atau 465 SSL) |
| `SMTP_FROM` / `NOTIFY_EMAIL` | otomatis | Opsional. Pengirim (bawaan: `SMTP_USER`) dan tujuan notifikasi (bawaan: email di Profil) |
| `RECAPTCHA_SITE_KEY` / `RECAPTCHA_SECRET` | kosong | Opsional. Kunci reCAPTCHA v2 untuk form kontak (aktif hanya jika keduanya diisi) |
| `GITHUB_USERNAME` | otomatis | Opsional. Bawaannya diambil dari sosial media "GitHub" di admin |

Jika MySQL Anda memakai password, ubah `DATABASE_URL` menjadi `root:PASSWORD@tcp(127.0.0.1:3306)/portfolio?charset=utf8mb4&parseTime=True&loc=Local`.

### Frontend (`frontend/.env`, opsional)

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api/v1` | Alamat API backend |

Salin `frontend/.env.example` menjadi `frontend/.env` jika perlu mengubahnya.

## Halaman Admin

Buka `http://localhost:5173/admin/login`, lalu masuk dengan `ADMIN_USERNAME` dan `ADMIN_PASSWORD` dari `backend/.env`. Sesi berlaku 12 jam.

Yang bisa dikelola:

- **Profil:** nama, headline, ringkasan, about, email, foto, pendidikan dan IPK.
- **Sosial Media, Proyek, Skill, Pengalaman:** tambah, ubah, dan hapus. Teknologi proyek ditulis dipisah koma. Kolom Urutan menentukan posisi tampil (angka kecil tampil lebih dulu).
- **Blog:** tulis artikel dalam Markdown, unggah gambar (cover dan di dalam isi artikel), atur tag, dan status draft atau terbit.
- **Statistik:** tampilan halaman, pengunjung unik, halaman terpopuler, sumber kunjungan, dan perangkat.
- **Media:** lihat semua gambar unggahan, ketahui dipakai di mana, dan hapus yang tidak dipakai. Gambar yang diganti atau dihapus dari blog, proyek, atau profil ikut terhapus otomatis dari folder `uploads`, dan sisa yang tertinggal disapu otomatis setiap jam (hanya yang berumur lebih dari 24 jam).
- **Pesan:** membaca dan menghapus pesan dari contact form.

Catatan penggunaan:

- Slug proyek hanya boleh huruf kecil, angka, dan tanda hubung (contoh: `farmacare`). Slug dipakai di URL `/projects/<slug>`.
- Link harus diawali `https://` atau `http://`. Untuk gambar, path situs seperti `/images/foto.jpg` juga boleh. Taruh file gambar di `frontend/public/images/`.
- Bagian yang datanya kosong (misalnya Skills atau Experience) otomatis disembunyikan di website dan tidak muncul di navigasi.
- Hanya ada satu akun admin. Untuk mengganti password, ubah `ADMIN_PASSWORD` di `.env` lalu restart backend.

## API

Semua respons sukses berbentuk `{"data": ...}`. Respons gagal berbentuk `{"error": "..."}`.

### Publik

| Method | Path | Fungsi |
|---|---|---|
| GET | `/healthz` | Cek server hidup (status 204) |
| GET | `/api/v1/profile` | Profil dan tautan sosial media |
| GET | `/api/v1/projects` | Daftar proyek beserta teknologi |
| GET | `/api/v1/projects/:slug` | Detail satu proyek |
| GET | `/api/v1/skills` | Daftar skill |
| GET | `/api/v1/experiences` | Daftar pengalaman |
| GET | `/api/v1/posts` | Daftar artikel yang terbit |
| GET | `/api/v1/posts/:slug` | Detail satu artikel |
| GET | `/api/v1/config` | Pengaturan publik (site key reCAPTCHA, kosong jika nonaktif) |
| GET | `/api/v1/github` | Data grafik kontribusi GitHub (cache 30 menit) |
| GET | `/uploads/<file>` | Gambar yang diunggah dari admin |
| POST | `/api/v1/track` | Mencatat satu tampilan halaman (dipanggil otomatis oleh frontend) |
| POST | `/api/v1/contact` | Kirim pesan dari contact form |

Aturan contact form: nama 2-100 karakter, email valid, pesan 10-2000 karakter. Status: `201` berhasil, `422` input tidak valid, `429` terlalu banyak permintaan (batas sekitar 1 per 10 detik per IP). Field `website` adalah honeypot anti-spam dan harus dikosongkan.

### Admin (butuh header `Authorization: Bearer <token>`)

| Method | Path | Fungsi |
|---|---|---|
| POST | `/api/v1/admin/login` | Login, mengembalikan token (tanpa Authorization) |
| GET | `/api/v1/admin/me` | Cek token valid |
| PUT | `/api/v1/admin/profile` | Ubah profil |
| POST, PUT, DELETE | `/api/v1/admin/social-links[/:id]` | Kelola sosial media |
| POST, PUT, DELETE | `/api/v1/admin/projects[/:id]` | Kelola proyek |
| POST, PUT, DELETE | `/api/v1/admin/skills[/:id]` | Kelola skill |
| POST, PUT, DELETE | `/api/v1/admin/experiences[/:id]` | Kelola pengalaman |
| GET, DELETE | `/api/v1/admin/messages[/:id]` | Lihat dan hapus pesan |
| GET, POST, PUT, DELETE | `/api/v1/admin/posts[/:id]` | Kelola artikel blog (termasuk draft) |
| POST | `/api/v1/admin/uploads` | Unggah gambar (JPG, PNG, GIF, WebP, maks 5 MB) |
| GET, DELETE | `/api/v1/admin/media[/:name]` | Daftar gambar unggahan dan hapus yang tidak dipakai |
| GET | `/api/v1/admin/mail` | Status notifikasi email |
| POST | `/api/v1/admin/mail/test` | Kirim email uji ke alamat tujuan |
| POST | `/api/v1/admin/media/cleanup` | Hapus semua gambar tidak dipakai (kecuali yang baru diunggah) |
| GET | `/api/v1/admin/stats?days=7\|30\|90` | Statistik pengunjung |

Contoh cek cepat:

```bash
curl localhost:8080/healthz
curl localhost:8080/api/v1/projects
```

## Perintah Frontend

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan (port 5173) |
| `npm run build` | Type-check lalu build produksi ke `dist/` |
| `npm run preview` | Pratinjau hasil build |

## Perlindungan Bot (reCAPTCHA, opsional)

Form kontak sudah dilindungi honeypot, batas laju, dan validasi. Untuk perlindungan tambahan terhadap bot, aktifkan Google reCAPTCHA v2:

1. Buka <https://www.google.com/recaptcha/admin/create>.
2. Pilih tipe **reCAPTCHA v2**, lalu **"I'm not a robot" Checkbox**. Tipe lain (v3 atau invisible) tidak cocok dengan kode ini.
3. Pada Domains, tambahkan `localhost` (untuk pengembangan) dan domain situs Anda.
4. Salin **Site Key** dan **Secret Key** ke `backend/.env`:
   ```
   RECAPTCHA_SITE_KEY=...
   RECAPTCHA_SECRET=...
   ```
5. Restart backend. Verifikasi "Saya bukan robot" muncul dalam jendela kecil setelah pengunjung menekan **Kirim pesan**, dan pesan terkirim otomatis begitu verifikasi selesai. Cek cepat: `http://localhost:8080/api/v1/config` menampilkan site key jika aktif.

Fitur ini hanya aktif jika **kedua** kunci diisi. Verifikasi dilakukan di backend, jadi bot tidak bisa melewatinya dengan memanggil API langsung. Untuk uji lokal tanpa membuat akun, Google menyediakan kunci uji (selalu lolos, dengan label peringatan): site key `6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI` dan secret `6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe`. Jangan dipakai di produksi.

## Notifikasi Email (opsional)

Setiap pesan baru dari form kontak tetap disimpan di database. Jika SMTP diatur, salinannya juga dikirim ke email Anda (Reply-To diarahkan ke pengirim, jadi cukup tekan Balas).

Contoh dengan Gmail, isi di `backend/.env` lalu restart backend:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=emailanda@gmail.com
SMTP_PASS=app-password-16-huruf-tanpa-spasi
```

1. Aktifkan verifikasi 2 langkah di akun Google.
2. Buka <https://myaccount.google.com/apppasswords>, buat App Password, dan salin ke `SMTP_PASS` (bukan password Gmail biasa).
3. Buka `/admin`, tab **Pesan**, lalu klik **Kirim email uji** untuk memastikan pengaturannya benar.

Alamat tujuan bawaannya adalah email di tab Profil, atau isi `NOTIFY_EMAIL`. Pengiriman email gagal tidak mempengaruhi pengunjung: pesan tetap tersimpan, dan kesalahannya dicatat di log backend. Notifikasi dibatasi 20 email per jam.

## Perintah Pengembangan (Makefile)

Jalankan dari folder utama. Di Windows, pasang `make` terlebih dahulu (misalnya `choco install make` atau `scoop install make`) dan jalankan dari Git Bash. Tanpa `make`, perintah manualnya ada di bagian instalasi di atas.

| Perintah | Fungsi |
|---|---|
| `make help` | Daftar semua perintah |
| `make setup` | Buat `backend/.env`, lalu jalankan `make deps` dan `make install` |
| `make deps` | `go mod tidy` untuk backend. Sekali jalan: berikutnya dilewati kecuali `go.mod` berubah (paksa: `make -B deps`) |
| `make install` | `npm install` untuk frontend. Sekali jalan: dilewati kecuali `package.json` berubah (paksa: `make -B install`) |
| `make run` | Jalankan backend (`:8080`) dan frontend (`:5173`) bersamaan. Ctrl+C untuk berhenti. Otomatis menyiapkan `.env`, `deps`, dan `install` jika belum |
| `make run-backend` / `make run-frontend` | Jalankan salah satunya saja |
| `make build` | Build backend (`backend/bin/`) dan frontend (`frontend/dist/`) |
| `make fmt` | Format kode Go |
| `make check` | Format, vet, test, dan build, sama seperti CI |
| `make clean` | Hapus hasil build |

Jika setelah Ctrl+C port 8080 masih terpakai (kadang terjadi di Windows), tutup proses `api` yang tertinggal lewat Task Manager.

## CI/CD

Workflow GitHub Actions ada di `.github/workflows/`:

- **Backend CI:** `gofmt`, `go vet`, build, dan test pada setiap push dan pull request yang menyentuh `backend/`.
- **Frontend CI:** `npm ci`, type-check, dan build pada perubahan di `frontend/`.
- **Dependabot:** pembaruan dependensi Go, npm, dan GitHub Actions secara berkala.

Agar CI berjalan, commit juga `backend/go.mod`, `backend/go.sum`, dan `frontend/package-lock.json`. Jalankan `make fmt` sebelum push pertama agar pemeriksaan format lulus. Dokumentasi arsitektur ada di [`docs/architecture.md`](docs/architecture.md) dan panduan kontribusi di [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Pemecahan Masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `go: command not found` | Go belum terpasang, atau terminal belum dibuka ulang setelah instalasi. |
| `no required module provides package ...` | Jalankan `go mod tidy` di folder `backend/`. |
| `Unknown database 'portfolio'` | Database belum dibuat. Lihat langkah 1. |
| `connection refused` ke port 3306 | MySQL belum di-start di XAMPP. |
| `Access denied for user 'root'` | `root` punya password. Sesuaikan `DATABASE_URL`. |
| `address already in use` | Port 8080 terpakai. Ubah `PORT`. |
| Error CORS di browser | Samakan `ALLOWED_ORIGIN` dengan alamat frontend. |
| Frontend menampilkan "Cannot reach the server" | Backend belum berjalan. |
| Peringatan `admin panel disabled` | `.env` tidak ada di folder `backend/`, atau `ADMIN_PASSWORD` / `JWT_SECRET` belum diisi (minimal 32 karakter). |
| Login: "Username atau password salah" | Nilainya tidak sama dengan `.env`. Restart backend setelah mengubah `.env`. |
| `undefined: Service` / `undefined: Repository` | File inti (`service.go`, `repository.go`, `handler.go`) tidak ada di foldernya. |

## Keamanan

- Jangan commit file `.env` ke Git. File itu sudah ada di `.gitignore`.
- Endpoint tulis memerlukan token JWT (HS256, berlaku 12 jam). Login dibatasi rate limit dan membandingkan kredensial secara constant-time.
- Input divalidasi sesuai batas kolom database. URL dengan skema selain `http(s)` ditolak untuk mencegah link berbahaya.
- Contact form dilindungi validasi, sanitasi HTML, batas ukuran request, honeypot, dan rate limit.
- Rate limit berjalan di memori satu instance. Jika di-deploy lebih dari satu instance, pindahkan ke Redis.
- Untuk produksi: set `GIN_MODE=release`, gunakan HTTPS, password admin yang kuat, serta database dan user MySQL khusus (jangan `root` tanpa password).

## Catatan

- Migrasi di `backend/migrations/*.sql` bersifat idempotent dan berjalan otomatis saat backend start.
- Data awal hanya berisi fakta dari brief (nama, pendidikan, 6 judul proyek). Sisanya diisi lewat halaman admin atau phpMyAdmin.
- Lisensi belum ditentukan. Tambahkan file `LICENSE` sesuai pilihan Anda jika repositori dibuat publik.
