import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LoadingState from '@/components/LoadingState';

export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <section className="card">
        <LoadingState message="Memverifikasi sesi JWT Anda..." />
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          message: 'Halaman ini wajib login. Silakan masuk terlebih dahulu.',
        }}
      />
    );
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <section className="card">
        <div className="state-box" role="alert">
          <span className="state-icon error" aria-hidden="true">
            <ShieldAlert size={26} />
          </span>
          <h1 className="page-title">403 — Akses Khusus {requiredRole.toUpperCase()}</h1>
          <p className="state-message">
            Akun Anda memiliki peran <strong>{user?.role}</strong> dan tidak memiliki izin
            untuk mengakses halaman ini.
          </p>
          <Link to="/" className="btn btn-primary">
            <Home size={16} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </section>
    );
  }

  return children;
}
