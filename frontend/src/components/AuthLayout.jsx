import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import { IdCard, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { env } from '@/config/env';
import { useAuth } from '@/context/AuthContext';
import LoadingState from '@/components/LoadingState';

export default function AuthLayout() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="main-area" style={{ minHeight: '100vh', justifyContent: 'center' }}>
        <main className="page-content" style={{ maxWidth: '520px', width: '100%', margin: '0 auto' }}>
          <section className="card">
            <LoadingState message="Memverifikasi sesi JWT Anda..." />
          </section>
        </main>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'anggota' ? '/pinjaman' : '/'} replace />;
  }

  return (
    <div className="main-area" style={{ minHeight: '100vh' }}>
      <header className="topbar">
        <div className="topbar-left">
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="brand-mark" aria-hidden="true">
              <ShieldCheck size={22} />
            </span>
            <div className="topbar-heading">
              <span className="topbar-kicker">{env.appSubtitle}</span>
              <span className="topbar-title">{env.appName}</span>
            </div>
          </Link>
        </div>

        <div className="topbar-right">
          <NavLink
            to="/login"
            className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '38px', padding: '0 14px', fontSize: '0.84rem' }}
          >
            <LogIn size={15} aria-hidden="true" />
            <span>Masuk</span>
          </NavLink>
          <NavLink
            to="/register"
            className={({ isActive }) => `btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '38px', padding: '0 14px', fontSize: '0.84rem' }}
          >
            <UserPlus size={15} aria-hidden="true" />
            <span>Registrasi</span>
          </NavLink>
          <div className="npm-pill" title="Identitas Mahasiswa">
            <IdCard size={16} aria-hidden="true" />
            <span className="mono">{env.studentNim}</span>
            <span className="npm-pill-meta">
              • {env.studentName} ({env.studentClass})
            </span>
          </div>
        </div>
      </header>

      <main className="page-content" style={{ maxWidth: '1120px', width: '100%', margin: '0 auto' }}>
        <Outlet />
      </main>

      <footer className="page-footer">
        <span>
          {env.appName} • React + Vite + Axios + JWT (Mode:{' '}
          <strong className="mono">{env.mode}</strong>)
        </span>
        <span className="mono">
          API: {env.apiBaseUrl} • NPM {env.studentNim}
        </span>
      </footer>
    </div>
  );
}
