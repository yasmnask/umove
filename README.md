# U-MOVE Monorepo

Struktur utama:

- `frontend/` — aplikasi Next.js (React, TypeScript, Tailwind, Vitest).
- `backend/` — aplikasi Laravel REST API.
- `skills/` — panduan kerja agen, tidak terkait runtime aplikasi.
- `prd*.md` — dokumen produk tingkat root.

## Menjalankan Frontend

```powershell
cd frontend
corepack pnpm install
corepack pnpm dev
```

Frontend berjalan di `http://localhost:3000`.

Konfigurasi API frontend ada di `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Menjalankan Backend

```powershell
cd backend
composer install
php artisan migrate
php artisan serve
```

Backend berjalan di `http://localhost:8000`.

Pastikan `backend/.env` memuat origin frontend:

```env
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

## Verifikasi

Frontend:

```powershell
cd frontend
corepack pnpm test
corepack pnpm exec tsc --noEmit
corepack pnpm build
```

Backend:

```powershell
cd backend
php artisan test
```

## Catatan

- `backend/.env` tidak dipindahkan ke frontend dan tidak boleh di-commit.
- Frontend tetap memakai alias `@/*` yang sekarang relatif terhadap `frontend/`.
- Perintah pnpm harus dijalankan dari `frontend/`, bukan dari root.
