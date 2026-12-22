import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Landmark,
  Users,
  Menu,
  X,
  IdCard,
  ShieldCheck,
  FilePlus2,
  UserPlus,
  LogIn,
  LogOut,
  UserCircle2,
  KeyRound,
} from 'lucide-react';
import { env } from '@/config/env';
import { useAuth } from '@/context/AuthContext';

const MAIN_NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: LayoutDashboard, end: true },
  { to: '/pinjaman', label: 'Data Pinjaman', icon: Landmark, end: true },
  { to: '/petugas', label: 'Data Petugas', icon: Users },
];

const FORM_NAV_ITEMS = [
  { to: '/pinjaman/tambah', label: 'Tambah Pinjaman', icon: FilePlus2 },
];

function getPageTitle(pathname, isAnggota) {
  if (pathname === '/') return 'Beranda Ringkasan';
  if (pathname === '/login') return 'Masuk (JWT Auth)';
  if (pathname === '/register') return 'Registrasi Akun';
  if (pathname === '/profil') return 'Profil & Sesi JWT';
  if (pathname === '/pinjaman/tambah') return 'Tambah Data Pinjaman';
  if (/^\/pinjaman\/[^/]+\/edit$/.test(pathname)) return 'Edit Data Pinjaman';
  if (pathname.startsWith('/pinjaman/')) return 'Detail Pinjaman';
  if (pathname === '/pinjaman') return isAnggota ? 'Pinjaman Saya' : 'Daftar Pinjaman';
  if (pathname.startsWith('/petugas/')) return 'Detail Petugas';
  if (pathname === '/petugas') return 'Daftar Petugas';
  return 'Halaman Tidak Ditemukan';
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAnggota, isPetugas, logout } = useAuth();
  const pageTitle = getPageTitle(pathname, isAnggota);

  const visibleMainNavItems = isAnggota
    ? [{ to: '/pinjaman', label: 'Pinjaman Saya', icon: Landmark, end: true }]
    : isPetugas
      ? MAIN_NAV_ITEMS
      : MAIN_NAV_ITEMS.filter((item) => item.to !== '/petugas');

  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    closeSidebar();
    logout('Anda telah keluar dari sesi.');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Navigasi utama">
        <div className="sidebar-brand">
          <span className="brand-mark" aria-hidden="true">
            <ShieldCheck size={22} />
          </span>
          <div className="brand-text">
            <span className="brand-title">{env.appName}</span>
            <span className="brand-subtitle">{env.appSubtitle}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Menu Utama</span>
          {visibleMainNavItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={closeSidebar}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}

          {!isPetugas && (
            <>
              <span className="nav-section-label" style={{ marginTop: '10px' }}>
                Ajukan Pinjaman (Anggota)
              </span>
              {FORM_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={closeSidebar}
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                >
                  <Icon size={19} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </>
          )}

          <span className="nav-section-label" style={{ marginTop: '10px' }}>
            Akun &amp; Keamanan (JWT)
          </span>
          {isAuthenticated ? (
            <>
              <NavLink
                to="/profil"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <KeyRound size={19} aria-hidden="true" />
                <span>Profil &amp; Token JWT</span>
              </NavLink>
              <button
                type="button"
                className="nav-link nav-link-btn"
                onClick={handleLogout}
              >
                <LogOut size={19} aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <LogIn size={19} aria-hidden="true" />
                <span>Masuk (Login)</span>
              </NavLink>
              <NavLink
                to="/register"
                onClick={closeSidebar}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <UserPlus size={19} aria-hidden="true" />
                <span>Registrasi Akun</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="student-card">
            <div className="student-card-label">Kuis 2–3 &amp; Tugas 4 (PAW II)</div>
            <div className="student-card-name">{env.studentName}</div>
            <div className="student-card-nim mono">
              NPM: {env.studentNim} • {env.studentClass}
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label={sidebarOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="topbar-heading">
              <span className="topbar-kicker">PAW II • Koperasi Simpan Pinjam</span>
              <span className="topbar-title">{pageTitle}</span>
            </div>
          </div>

          <div className="topbar-right">
            {isAuthenticated && user ? (
              <Link to="/profil" className={`role-badge role-${user.role}`} title="Lihat Profil & Sesi JWT">
                <UserCircle2 size={15} aria-hidden="true" />
                <span>{user.namaLengkap}</span>
                <span className="mono" style={{ opacity: 0.85 }}>
                  ({user.role.toUpperCase()})
                </span>
              </Link>
            ) : (
              <Link to="/login" className="btn btn-secondary" style={{ minHeight: '38px', padding: '0 12px', fontSize: '0.84rem' }}>
                <LogIn size={15} aria-hidden="true" />
                <span>Masuk</span>
              </Link>
            )}

            <div className="npm-pill" title="Identitas Mahasiswa">
              <IdCard size={16} aria-hidden="true" />
              <span className="mono">{env.studentNim}</span>
              <span className="npm-pill-meta">
                • {env.studentName} ({env.studentClass})
              </span>
            </div>
          </div>
        </header>

        <main className="page-content">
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
    </div>
  );
}
