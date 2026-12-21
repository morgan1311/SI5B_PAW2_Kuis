// Konfigurasi environment terpusat yang dibaca dari file .env via Vite (import.meta.env)
export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'Koperasi Simpan Pinjam',
  appSubtitle: import.meta.env.VITE_APP_SUBTITLE || 'Sistem Manajemen Pinjaman & Petugas',
  studentName: import.meta.env.VITE_STUDENT_NAME || 'Muhammad Ammar Shadiq',
  studentNim: import.meta.env.VITE_STUDENT_NIM || '2428240077',
  studentClass: import.meta.env.VITE_STUDENT_CLASS || 'SI5B',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, ''),
  mode: import.meta.env.MODE,
  isDev: import.meta.env.DEV,
};
