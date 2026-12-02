# Portfolio — Nurwahyu Akbar Maulidy

Website portfolio full-stack dengan arsitektur terpisah antara frontend dan backend.

| Bagian | Teknologi | Status |
|---|---|---|
| Backend | Go, Gin, GORM, REST API | Siap dijalankan |
| Database | PostgreSQL | Siap dijalankan |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Motion | Siap dijalankan |

## Prasyarat

- Go 1.23 atau lebih baru
- Node.js 20 atau lebih baru (untuk frontend)
- PostgreSQL 14 atau lebih baru (service sedang berjalan)
- Opsional: Docker dan Docker Compose, sebagai alternatif tanpa instalasi Go dan PostgreSQL

## Struktur Proyek

```
portfolio/
├── backend/
│   ├── cmd/api/main.go        # entry point, koneksi DB, menjalankan migrasi
│   ├── internal/
│   │   ├── config/            # konfigurasi dari environment variable
│   │   ├── handler/           # HTTP handler dan validasi request
│   │   ├── service/           # logika bisnis
│   │   ├── repository/        # akses database (GORM)
│   │   ├── model/             # entity dan bentuk JSON
│   │   ├── middleware/        # CORS, security headers, rate limit
│   │   └── routes/            # definisi endpoint
│   ├── migrations/            # skema dan data awal (SQL)
│   ├── Dockerfile
│   └── .env.example
├── frontend/                  # React + Vite (components, sections, pages, hooks, services)
├── docker-compose.yml
└── README.md
```

## Inisialisasi Awal (Tanpa Docker)

### 1. Pastikan PostgreSQL berjalan

Backend memakai database bawaan: user `postgres`, database `postgres`, port `5432`. Tidak perlu membuat database baru.

### 2. Unduh dependensi

```bash
cd portfolio/backend
go mod tidy
```

Langkah ini cukup dilakukan sekali. Hasilnya adalah file `go.sum`.

### 3. Atur koneksi database

Nilai bawaan adalah `postgres://postgres:postgres@localhost:5432/postgres`. Jika password PostgreSQL Anda berbeda, set `DATABASE_URL`.

Linux / macOS:
```bash
export DATABASE_URL="postgres://postgres:PASSWORD_ANDA@localhost:5432/postgres?sslmode=disable"
```

Windows PowerShell:
```powershell
$env:DATABASE_URL="postgres://postgres:PASSWORD_ANDA@localhost:5432/postgres?sslmode=disable"
```

Jika password memuat karakter khusus, tulis dalam bentuk URL-encoded (contoh: `@` menjadi `%40`). File `.env` tidak dibaca otomatis. `.env.example` hanya contoh nilai.

### 4. Jalankan backend

```bash
go run ./cmd/api
```

Saat pertama kali berjalan, backend membuat semua tabel dan mengisi data awal secara otomatis. Server aktif di `http://localhost:8080`.

## Inisialisasi Awal (Dengan Docker)

Dari folder `portfolio/`:

```bash
docker compose up --build
```

Perintah ini menjalankan PostgreSQL (port 5432) dan API (port 8080) sekaligus. Database di Docker terpisah dari PostgreSQL lokal. Hentikan dengan `docker compose down`. Tambahkan `-v` untuk ikut menghapus data.

## Tata Cara Penggunaan

### Variabel environment

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `PORT` | `8080` | Port server API |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5432/postgres?sslmode=disable` | Koneksi PostgreSQL |
| `ALLOWED_ORIGIN` | `http://localhost:5173` | Origin frontend yang diizinkan CORS |
| `GIN_MODE` | `debug` | Gunakan `release` untuk produksi |

### Endpoint API

| Method | Path | Fungsi |
|---|---|---|
| GET | `/healthz` | Cek server hidup (status 204) |
| GET | `/api/v1/profile` | Profil dan tautan sosial media |
| GET | `/api/v1/projects` | Daftar proyek beserta teknologi |
| GET | `/api/v1/projects/:slug` | Detail satu proyek |
| GET | `/api/v1/skills` | Daftar skill per kategori |
| GET | `/api/v1/experiences` | Daftar pengalaman |
| POST | `/api/v1/contact` | Kirim pesan dari contact form |

Semua respons sukses berbentuk `{"data": ...}`. Respons gagal berbentuk `{"error": "..."}`.

### Mencoba API

```bash
curl localhost:8080/healthz
curl localhost:8080/api/v1/profile
curl localhost:8080/api/v1/projects
curl localhost:8080/api/v1/projects/farmacare

curl -X POST localhost:8080/api/v1/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Tes","email":"tes@example.com","message":"Pesan percobaan minimal 10 karakter"}'
```

Aturan contact form: nama 2-100 karakter, email valid, pesan 10-2000 karakter. Kode status: `201` berhasil, `422` input tidak valid, `429` terlalu banyak permintaan (batas sekitar 1 permintaan per 10 detik per IP, burst 3).

Field `website` pada body contact adalah honeypot anti-spam dan harus dibiarkan kosong. Permintaan yang mengisinya diabaikan secara diam-diam.

### Mengisi dan mengubah data

Data awal hanya berisi fakta yang ada di brief: nama, headline, pendidikan, dan 6 judul proyek. Field lain sengaja kosong dan tidak diisi data karangan. Kosongnya field tidak menyebabkan error.

Cara mengisi, misalnya lewat `psql`:

```sql
UPDATE profiles SET email = 'email@anda.com', about = '...' WHERE id = 1;
INSERT INTO social_links (platform, url, sort_order) VALUES ('GitHub', 'https://github.com/...', 1);
UPDATE projects SET description = '...', github_url = '...' WHERE slug = 'farmacare';
INSERT INTO skills (category, name, sort_order) VALUES ('Backend Development', 'Golang', 1);
INSERT INTO experiences (kind, title, organization, period, description)
VALUES ('internship', '...', '...', '...', '...');
```

Menambahkan teknologi ke proyek:

```sql
INSERT INTO technologies (name) VALUES ('React') ON CONFLICT (name) DO NOTHING;
INSERT INTO project_technologies (project_id, technology_id)
SELECT p.id, t.id FROM projects p, technologies t WHERE p.slug = 'farmacare' AND t.name = 'React';
```

Perubahan lewat SQL tidak akan tertimpa saat server restart, karena seed memakai `ON CONFLICT DO NOTHING`.

### Melihat pesan contact form

```sql
SELECT name, email, message, created_at FROM contact_messages ORDER BY created_at DESC;
```

## Pemecahan Masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `password authentication failed` | Password di `DATABASE_URL` salah. Sesuaikan dengan password PostgreSQL Anda. |
| `connection refused` | Service PostgreSQL belum berjalan, atau port bukan 5432. |
| `address already in use` | Port 8080 terpakai. Ubah dengan variabel `PORT`. |
| Error CORS di browser | Samakan `ALLOWED_ORIGIN` dengan alamat frontend. |
| Error saat `go build` | Jalankan `go mod tidy` lebih dulu, pastikan Go 1.23 atau lebih baru. |

## Catatan Keamanan

- Tabel dibuat di schema `public` database `postgres` bawaan. Ini cukup untuk pengembangan lokal. Untuk produksi, gunakan database dan user khusus dengan password kuat.
- Gunakan `GIN_MODE=release` dan `sslmode=require` pada koneksi database di produksi.
- Rate limit berjalan di memori satu instance. Jika di-deploy lebih dari satu instance, pindahkan ke Redis.

## Menjalankan Frontend

Buka terminal kedua (backend harus tetap berjalan):

```bash
cd portfolio/frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Frontend mengambil data dari `http://localhost:8080/api/v1`. Untuk mengubahnya, salin `.env.example` menjadi `.env` lalu ubah `VITE_API_URL` (Vite membaca file `.env` otomatis).

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan (port 5173) |
| `npm run build` | Type-check lalu build produksi ke `dist/` |
| `npm run preview` | Pratinjau hasil build |

Perilaku data kosong: bagian yang belum ada datanya (Skills, Experience, deskripsi, thumbnail, link) otomatis disembunyikan dan tidak muncul di navigasi. Setelah Anda mengisi data lewat SQL, muat ulang halaman. Foto profil memakai monogram inisial sampai `avatar_url` diisi. Contact form selalu tampil.

Saat deployment, build frontend dengan `VITE_API_URL` produksi dan set `ALLOWED_ORIGIN` backend ke domain frontend.

## Rencana Tahap Berikutnya

1. Swagger/OpenAPI dan pengujian otomatis.
2. Dockerfile frontend dan panduan deployment.
3. Pengisian konten asli (proyek, skill, pengalaman) setelah data tersedia.
