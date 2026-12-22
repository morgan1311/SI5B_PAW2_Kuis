import axios from 'axios';
import { env } from '@/config/env';
import { clearAuthStorage, getToken } from '@/utils/tokenStorage';

/**
 * Event global agar AuthContext otomatis logout saat backend membalas 401
 * (token hilang, tidak valid, atau kedaluwarsa).
 */
export const AUTH_UNAUTHORIZED_EVENT = 'ksp:auth-unauthorized';

/**
 * Instance Axios terpusat (Tugas 4 - Axios & JWT).
 */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: otomatis menyisipkan header Authorization: Bearer <token>
apiClient.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function isRequestCanceled(error) {
  return Boolean(
    axios.isCancel(error) ||
      error?.code === 'ERR_CANCELED' ||
      error?.name === 'CanceledError' ||
      error?.name === 'AbortError'
  );
}

// Response Interceptor: normalisasi pesan error dan tangani 401 otomatis
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Jangan ubah error pembatalan request (AbortController / navigasi halaman / React StrictMode)
    if (isRequestCanceled(error)) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const data = error.response?.data;
    const requestUrl = String(error.config?.url || '');
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint && getToken()) {
      clearAuthStorage();
      window.dispatchEvent(
        new CustomEvent(AUTH_UNAUTHORIZED_EVENT, {
          detail: { message: data?.message || 'Sesi Anda telah berakhir. Silakan login kembali.' },
        })
      );
    }

    const message =
      data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Permintaan ke server melebihi batas waktu.'
        : error.message === 'Network Error'
          ? 'Tidak dapat terhubung ke server API. Pastikan backend aktif.'
          : error.message || 'Terjadi kesalahan saat menghubungi server.');

    const normalized = new Error(message);
    normalized.name = error.name || 'Error';
    normalized.code = error.code;
    normalized.status = status;
    normalized.detail = data?.detail || null;
    normalized.response = error.response;
    return Promise.reject(normalized);
  }
);

export const authApi = {
  async register(payload) {
    const { data } = await apiClient.post('/auth/register', payload);
    return data;
  },

  async login(payload) {
    const { data } = await apiClient.post('/auth/login', payload);
    return data;
  },

  async me(signal) {
    const { data } = await apiClient.get('/auth/me', { signal });
    return data;
  },
};

export const pinjamanApi = {
  async getAll({ status, sort, fields } = {}, signal) {
    const params = {};
    if (status) params.status = status;
    if (sort) params.sort = sort;
    if (fields) params.fields = fields;

    const { data } = await apiClient.get('/pinjaman', { params, signal });
    return data;
  },

  async getById(id, signal) {
    const { data } = await apiClient.get(`/pinjaman/${encodeURIComponent(id)}`, { signal });
    return data;
  },

  async create(payload) {
    const { data } = await apiClient.post('/pinjaman', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/pinjaman/${encodeURIComponent(id)}`, payload);
    return data;
  },

  async remove(id) {
    await apiClient.delete(`/pinjaman/${encodeURIComponent(id)}`);
    return null;
  },
};

export const petugasApi = {
  async getAll(signal) {
    const { data } = await apiClient.get('/petugas', { signal });
    return data;
  },

  async getById(id, signal) {
    const { data } = await apiClient.get(`/petugas/${encodeURIComponent(id)}`, { signal });
    return data;
  },

  async create(payload) {
    const { data } = await apiClient.post('/petugas', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/petugas/${encodeURIComponent(id)}`, payload);
    return data;
  },

  async remove(id) {
    await apiClient.delete(`/petugas/${encodeURIComponent(id)}`);
    return null;
  },
};
