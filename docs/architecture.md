# Arsitektur

```mermaid
flowchart LR
  Browser["Browser (React + Vite)"] -->|REST / JSON| API["Backend (Go + Gin)"]
  API --> DB[(MySQL / MariaDB)]
  API -->|cache 30 menit| GH["github-contributions-api"]
```

Frontend dan backend adalah aplikasi terpisah yang berkomunikasi lewat REST API. Frontend tidak pernah
mengakses database secara langsung.

## Backend (`backend/`)

Arsitektur berlapis dengan arah ketergantungan satu arah:

```
routes -> handler -> service -> repository -> database
                         \-> model (entity dan bentuk JSON)
```

| Lapisan | Tanggung jawab |
|---|---|
| `routes` | Daftar endpoint dan middleware per grup |
| `handler` | Validasi request, kode status HTTP, bentuk response |
| `service` | Logika bisnis (sanitasi, cache GitHub, pencatatan statistik) |
| `repository` | Query database (GORM) |
| `middleware` | CORS, security headers, rate limit, autentikasi JWT |
| `config` | Konfigurasi dari environment variable dan `.env` |

Migrasi SQL ada di `backend/migrations/` dan dijalankan berurutan saat startup. Semuanya idempotent
(`CREATE TABLE IF NOT EXISTS`, `INSERT IGNORE`).

## Database

| Tabel | Isi |
|---|---|
| `profiles` | Profil pemilik (satu baris) |
| `social_links` | Tautan sosial media |
| `projects`, `technologies`, `project_technologies` | Proyek dan teknologinya (many-to-many) |
| `skills`, `experiences` | Skill dan pengalaman |
| `posts` | Artikel blog (Markdown, draft/terbit) |
| `contact_messages` | Pesan dari contact form |
| `page_views` | Statistik kunjungan (tanpa IP) |

## Autentikasi

Endpoint publik hanya membaca (kecuali contact form dan pencatatan kunjungan). Endpoint `/api/v1/admin/*`
memerlukan JWT (HS256, 12 jam) yang didapat dari `/admin/login`. Kredensial berasal dari environment
variable, bukan dari database.

## Frontend (`frontend/src/`)

| Folder | Isi |
|---|---|
| `pages/` | Halaman per route (Home, Blog, BlogPost, ProjectDetail, Admin) |
| `sections/` | Bagian halaman beranda |
| `components/` | Komponen yang dipakai ulang (Navbar, FormCard, Markdown, dan lain-lain) |
| `services/` | Klien API (`api.ts`, `admin.ts`, `blog.ts`, `github.ts`, `track.ts`) |
| `hooks/` | `useApi`, `useTheme` |

## Keputusan desain

- **Tanpa JWT di sisi publik:** situs publik hanya membaca data, sehingga autentikasi hanya untuk admin.
- **Statistik tanpa cookie dan IP:** pengunjung dibedakan lewat HMAC harian dari IP dan user agent.
- **Rate limit di memori:** cukup untuk satu instance. Pindahkan ke Redis jika di-deploy lebih dari satu instance.
- **Konten Markdown tanpa HTML mentah:** mencegah XSS pada artikel blog.
