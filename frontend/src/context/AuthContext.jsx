import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AUTH_UNAUTHORIZED_EVENT, authApi, isRequestCanceled } from '@/services/api';
import {
  clearAuthStorage,
  getStoredUser,
  getToken,
  isTokenExpired,
  setStoredUser,
  setToken,
} from '@/utils/tokenStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  const [authNotice, setAuthNotice] = useState(null);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setStoredUser(nextUser);
    setTokenState(nextToken);
    setUser(nextUser);
    setAuthNotice(null);
  }, []);

  const logout = useCallback((notice = null) => {
    clearAuthStorage();
    setTokenState(null);
    setUser(null);
    setAuthNotice(notice);
  }, []);

  const refreshProfile = useCallback(async (signal) => {
    const currentToken = getToken();
    if (!currentToken) {
      setLoading(false);
      return null;
    }

    if (isTokenExpired(currentToken)) {
      logout('Sesi JWT telah kedaluwarsa. Silakan login kembali.');
      setLoading(false);
      return null;
    }

    try {
      const data = await authApi.me(signal);
      if (signal?.aborted) return null;
      if (data?.user) {
        setStoredUser(data.user);
        setUser(data.user);
        return data.user;
      }
      return null;
    } catch (err) {
      if (signal?.aborted || isRequestCanceled(err)) return null;
      if (err.status === 401) {
        logout('Sesi Anda tidak valid atau sudah berakhir. Silakan login kembali.');
      }
      return null;
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [logout]);

  // Verifikasi token saat aplikasi pertama kali dibuka
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    refreshProfile(controller.signal);
    return () => controller.abort();
  }, [refreshProfile]);

  // Dengarkan event 401 dari response interceptor Axios
  useEffect(() => {
    const handleUnauthorized = (event) => {
      logout(event.detail?.message || 'Sesi berakhir. Silakan login kembali.');
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [logout]);

  const login = useCallback(
    async (credentials) => {
      const data = await authApi.login(credentials);
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authApi.register(payload);
      if (data?.token && data?.user) {
        persistSession(data.token, data.user);
      }
      return data;
    },
    [persistSession]
  );

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      authNotice,
      isAuthenticated: Boolean(token && user),
      isAnggota: Boolean(token && user && String(user.role || '').trim().toLowerCase() === 'anggota'),
      isPetugas: Boolean(token && user && String(user.role || '').trim().toLowerCase() === 'petugas'),
      login,
      register,
      logout,
      refreshProfile,
      clearAuthNotice,
    }),
    [token, user, loading, authNotice, login, register, logout, refreshProfile, clearAuthNotice]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>.');
  }
  return context;
}
