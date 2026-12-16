# Panduan Kontribusi

## Menyiapkan lingkungan

```bash
make setup   # buat backend/.env, pasang dependensi backend dan frontend
make run     # jalankan backend dan frontend
```

Tanpa `make`, ikuti langkah manual di [README](README.md).

## Alur kerja

1. Buat branch dari `main`: `feat/nama-fitur`, `fix/nama-bug`, atau `docs/topik`.
2. Buat perubahan kecil dan terfokus.
3. Jalankan `make check` sebelum commit (format, vet, test, build).
4. Buka pull request dan isi template yang tersedia.

## Pesan commit

Gunakan format [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(blog): tambah filter tag
fix(admin): perbaiki validasi slug
docs: perbarui README
```

## Standar kode

- Go: ikuti `gofmt` dan `go vet`. Tambahkan test untuk logika baru.
- Frontend: TypeScript strict, komponen kecil dan dapat dipakai ulang.
- Perubahan skema database: tambahkan file SQL baru di `backend/migrations/` (urutan nomor, idempotent). Jangan mengubah migrasi yang sudah dipakai.
- Jangan pernah meng-commit `.env`, token, atau password.
