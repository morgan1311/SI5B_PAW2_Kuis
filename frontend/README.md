# Frontend Koperasi Simpan Pinjam (`2428240077-frontend`)

Proyek frontend React + Vite untuk mengonsumsi RESTful API Tugas 3/UTS **Koperasi Simpan Pinjam (Pinjaman & Petugas)**.

- **Nama:** Muhammad Ammar Shadiq
- **NPM:** `2428240077`
- **Kelas:** SI5B

## Cakupan Pengerjaan Saat Ini
- **Kuis 2 – Build Tools (Vite):**
  - Proyek React + Vite (`vite.config.js` dengan path alias `@` dan dev server proxy `/api`).
  - Konfigurasi `.env` dan template `.env.example`.
  - Struktur folder modular (`config`, `services`, `utils`, `components`, `pages`).
  - Routing menggunakan `react-router-dom`.
  - Menampilkan data dari API Tugas 3/UTS (`/api/pinjaman` dan `/api/petugas`).
  - NPM (`2428240077`) selalu tampil di header & sidebar pada setiap halaman.
- **Kuis 3 – Form & Validasi:**
  - Form Registrasi Akun (`/register`) dengan validasi sisi klien lengkap (format email, no. HP Indonesia, kekuatan password, konfirmasi password, persetujuan syarat) dan **state bersarang** `alamat.jalan`, `alamat.kota`, `alamat.kodePos`.
  - Form Tambah & Edit Pinjaman (`/pinjaman/tambah`, `/pinjaman/:id/edit`) terhubung ke `POST /api/pinjaman` dan `PUT /api/pinjaman/:id` dengan validasi sisi klien serta **state bersarang** `jaminan.jenis` & `jaminan.keterangan`.
  - Form Tambah & Edit Petugas langsung di halaman `/petugas`.
  - Preview JSON state/payload secara real-time.
- **Tugas 4 – Axios & JWT:**
  - Migrasi HTTP client ke **Axios** (`src/services/api.js`) lengkap dengan request interceptor (`Authorization: Bearer <token>`) dan response interceptor (auto logout saat `401`).
  - Halaman **Login** (`/login`) & **Registrasi** (`/register`) terhubung ke backend `POST /api/auth/login` & `POST /api/auth/register`.
  - Penyimpanan token JWT di `localStorage` (`src/utils/tokenStorage.js`) & verifikasi sesi `GET /api/auth/me` via `AuthContext`.
  - **Protected Route** (`ProtectedRoute.jsx`) melindungi `/pinjaman/tambah`, `/pinjaman/:id/edit`, dan `/profil`.
  - Halaman **Profil & Sesi JWT** (`/profil`) menampilkan info akun, role RBAC, masa berlaku token, salin Bearer token, dan payload decoded.
  - **CRUD lengkap** pada Pinjaman & Petugas dengan **Hapus khusus Petugas** (divalidasi di frontend UI dan diproteksi middleware `requireRole('petugas')` di backend).

## Struktur Folder
```text
frontend/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── config/
    │   └── env.js
    ├── services/
    │   └── api.js
    ├── utils/
    │   └── format.js
    ├── components/
    │   ├── EmptyState.jsx
    │   ├── ErrorState.jsx
    │   ├── Layout.jsx
    │   ├── LoadingState.jsx
    │   ├── StatCard.jsx
    │   └── StatusBadge.jsx
    └── pages/
        ├── DashboardPage.jsx
        ├── NotFoundPage.jsx
        ├── PetugasDetailPage.jsx
        ├── PetugasListPage.jsx
        ├── PinjamanDetailPage.jsx
        └── PinjamanListPage.jsx
```

## Routing Aplikasi
| Path | Halaman | Endpoint API |
| :--- | :--- | :--- |
| `/` | Beranda Ringkasan | `GET /api/pinjaman`, `GET /api/petugas` |
| `/pinjaman` | Daftar Pinjaman (filter status, sort jumlah, cari) | `GET /api/pinjaman` |
| `/pinjaman/:id` | Detail Pinjaman (jaminan embedded & petugas populated) | `GET /api/pinjaman/:id` |
| `/petugas` | Daftar Petugas | `GET /api/petugas` |
| `/petugas/:id` | Detail Petugas & Pinjaman Terkait | `GET /api/petugas/:id` |
| `*` | Halaman 404 | - |

## Cara Menjalankan
1. Pastikan **MongoDB** dan **Backend Express** sudah berjalan di `http://localhost:5000`.
2. Salin `.env.example` menjadi `.env` (jika belum ada):
   ```bash
   cp .env.example .env
   ```
3. Pasang dependensi:
   ```bash
   npm install
   ```
4. Jalankan server pengembangan Vite:
   ```bash
   npm run dev
   ```
   Akses melalui `http://localhost:5173`.
5. Build produksi:
   ```bash
   npm run build
   ```

> Catatan: Sesuai ketentuan, file `.env`, folder `node_modules`, dan folder `dist` sudah dimasukkan ke `.gitignore` dan tidak boleh di-push ke GitHub.
