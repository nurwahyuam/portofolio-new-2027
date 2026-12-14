# Portfolio — Nurwahyu Akbar Maulidy

Website portfolio full-stack dengan frontend dan backend terpisah, lengkap dengan halaman admin untuk mengelola seluruh isinya.

| Bagian | Teknologi |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Motion, Lucide |
| Backend | Go, Gin, GORM, REST API, JWT (khusus admin) |
| Database | MySQL / MariaDB (XAMPP) |

## Prasyarat

- [Go](https://go.dev/dl/) 1.23 atau lebih baru
- [Node.js](https://nodejs.org/) 20 atau lebih baru
- [XAMPP](https://www.apachefriends.org/) (modul MySQL dan, untuk phpMyAdmin, Apache)

## Struktur Proyek

```
portfolio/
├── backend/
│   ├── cmd/api/main.go          # entry point, koneksi DB, menjalankan migrasi
│   ├── internal/
│   │   ├── config/              # konfigurasi dari environment variable dan file .env
│   │   ├── handler/             # handler publik (handler.go) dan admin (admin.go)
│   │   ├── service/             # logika bisnis
│   │   ├── repository/          # akses database (GORM)
│   │   ├── model/               # entity dan bentuk JSON
│   │   ├── middleware/          # CORS, security headers, rate limit, autentikasi JWT
│   │   └── routes/              # definisi endpoint
│   ├── migrations/              # skema dan data awal (SQL)
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/          # Navbar, Footer, ProjectCard, FormCard, dll.
│       ├── sections/            # Hero, About, Projects, Skills, Experience, Contact
│       ├── pages/               # Home, ProjectDetail, Admin, AdminLogin
│       ├── hooks/               # useApi, useTheme
│       ├── services/            # api.ts (publik), admin.ts (admin)
│       └── types/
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
| `ADMIN_USERNAME` | `admin` | Username login admin |
| `ADMIN_PASSWORD` | kosong | Password admin. Panel admin nonaktif jika kosong |
| `JWT_SECRET` | kosong | Kunci penandatangan token, minimal 32 karakter. Panel admin nonaktif jika kosong atau kurang |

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
- `docker-compose.yml` masih mengarah ke PostgreSQL dan tidak lagi dipakai. Hapus saja jika Anda tidak memakai Docker.
