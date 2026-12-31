# Panduan Deploy Vercel (Backend & Frontend)

Proyek ini berisi **Backend Express + MongoDB** di root repo dan **Frontend React + Vite** di folder `frontend/`. Karena itu, buat **2 project terpisah di Vercel** dari repositori GitHub yang sama:
`https://github.com/morgan1311/SI5B_PAW2_Kuis`

---

## Prasyarat
1. **Push** semua perubahan terbaru ke GitHub:
   ```powershell
   git add .
   git commit -m "chore: siapkan konfigurasi deploy vercel"
   git push origin main
   ```
2. Pastikan database menggunakan **MongoDB Atlas** (Vercel tidak bisa mengakses `mongodb://localhost:27017`):
   - Di Atlas → **Network Access** → tambahkan `0.0.0.0/0` (Allow Access from Anywhere).
   - Salin connection string (`mongodb+srv://.../<nama_db>?retryWrites=true&w=majority`).

---

## 1. Deploy Backend (Express Serverless)
1. Buka [vercel.com/new](https://vercel.com/new) → import repo `SI5B_PAW2_Kuis`.
2. Pengaturan project:
   - **Project Name:** misalnya `si5b-paw2-backend`
   - **Root Directory:** `.` (biarkan kosong / root)
   - **Framework Preset:** Other
   - Konfigurasi otomatis memakai [vercel.json](vercel.json) dan [.vercelignore](.vercelignore).
3. Tambahkan **Environment Variables**:
   | Key | Value |
   | :--- | :--- |
   | `DB_URI` | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<nama_db>?retryWrites=true&w=majority` |
   | `JWT_SECRET` | String acak minimal 32 karakter |
   | `JWT_EXPIRES_IN` | `1d` |
   | `CORS_ORIGIN` | *(kosongkan dulu, atau isi sementara `*`; setelah frontend deploy, ganti dengan URL frontend)* |
4. Klik **Deploy**.
5. Verifikasi di browser:
   - `https://<url-backend>.vercel.app/` → JSON `status: "ok"`
   - `https://<url-backend>.vercel.app/api/health` → JSON `database: "connected"`

---

## 2. Deploy Frontend (React + Vite)
1. Buka [vercel.com/new](https://vercel.com/new) → import repo `SI5B_PAW2_Kuis` **sekali lagi** sebagai project baru.
2. Pengaturan project:
   - **Project Name:** misalnya `si5b-paw2-frontend`
   - **Root Directory:** `frontend` *(wajib klik Edit dan pilih folder `frontend`)*
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - Rewrite SPA sudah diatur di [frontend/vercel.json](frontend/vercel.json).
3. Tambahkan **Environment Variables**:
   | Key | Value |
   | :--- | :--- |
   | `VITE_API_BASE_URL` | `https://<url-backend>.vercel.app/api` *(wajib diakhiri `/api`, tanpa slash di akhir)* |
   | `VITE_APP_NAME` | `Koperasi Simpan Pinjam` |
   | `VITE_APP_SUBTITLE` | `Sistem Manajemen Pinjaman & Petugas` |
   | `VITE_STUDENT_NAME` | `Muhammad Ammar Shadiq` |
   | `VITE_STUDENT_NIM` | `2428240077` |
   | `VITE_STUDENT_CLASS` | `SI5B` |
4. Klik **Deploy**.

---

## 3. Kunci CORS Backend ke URL Frontend
Setelah URL frontend didapat:
1. Buka project **Backend** di Vercel → **Settings → Environment Variables**.
2. Ubah `CORS_ORIGIN` menjadi:
   ```text
   https://<url-frontend>.vercel.app,http://localhost:5173
   ```
   *(tanpa trailing slash `/`)*
3. Buka tab **Deployments** → klik menu `...` pada deployment terbaru → **Redeploy** agar env baru aktif.

---

## Checklist Informasi URL Deploy
Isi setelah kedua project selesai di-deploy:
- **URL Backend:** `https://<isi-url-backend>.vercel.app`
- **Health Check Backend:** `https://<isi-url-backend>.vercel.app/api/health`
- **URL Frontend:** `https://<isi-url-frontend>.vercel.app`
- **Repository GitHub:** `https://github.com/morgan1311/SI5B_PAW2_Kuis`
