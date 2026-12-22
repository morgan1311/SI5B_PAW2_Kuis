import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Copy,
  KeyRound,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime } from '@/utils/format';
import { decodeJwtPayload, isTokenExpired, maskToken } from '@/utils/tokenStorage';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, token, logout, refreshProfile, isPetugas } = useAuth();
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const decodedPayload = useMemo(() => decodeJwtPayload(token), [token]);
  const expired = useMemo(() => isTokenExpired(token), [token]);

  const handleCopyToken = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika clipboard API tidak tersedia
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshProfile();
    setRefreshing(false);
  };

  const handleLogout = () => {
    logout('Anda telah keluar dari sesi.');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profil &amp; Sesi JWT</h1>
          <p className="page-description">
            Halaman ini dilindungi <code className="mono">ProtectedRoute</code> (wajib login).
            Token JWT dikirim otomatis oleh interceptor Axios pada header{' '}
            <code className="mono">Authorization: Bearer ...</code>.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? 'spin' : ''} aria-hidden="true" />
            <span>Verifikasi /me</span>
          </button>
          <button type="button" className="btn btn-danger" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      <section className="two-col-grid">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Identitas Pengguna</h2>
              <p className="card-subtitle">Data terverifikasi dari GET /api/auth/me</p>
            </div>
            <User size={19} color="var(--brand-700)" aria-hidden="true" />
          </div>
          <div className="card-body">
            <dl className="kv-list">
              <div className="kv-item">
                <dt className="kv-label">Nama Lengkap</dt>
                <dd className="kv-value">{user?.namaLengkap || '-'}</dd>
              </div>
              <div className="kv-item">
                <dt className="kv-label">Alamat Email</dt>
                <dd className="kv-value mono">{user?.email || '-'}</dd>
              </div>
              <div className="kv-item">
                <dt className="kv-label">Nomor Telepon</dt>
                <dd className="kv-value mono">{user?.noTelepon || '-'}</dd>
              </div>
              <div className="kv-item">
                <dt className="kv-label">Peran (Role RBAC)</dt>
                <dd className="kv-value">
                  <span className={`role-badge role-${user?.role || 'anggota'}`}>
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>{String(user?.role || 'anggota').toUpperCase()}</span>
                  </span>
                </dd>
              </div>
              <div className="kv-item">
                <dt className="kv-label">Hak Hapus Data (DELETE)</dt>
                <dd className="kv-value">
                  {isPetugas
                    ? 'Diizinkan (Petugas)'
                    : 'Tidak diizinkan — khusus Petugas (API mengembalikan 403)'}
                </dd>
              </div>
              {user?.role === 'petugas' ? (
                <div className="kv-item">
                  <dt className="kv-label">Kode Petugas</dt>
                  <dd className="kv-value">
                    <span className="code-chip mono">{user?.kode || '-'}</span>
                  </dd>
                </div>
              ) : (
                <div className="kv-item">
                  <dt className="kv-label">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <MapPin size={13} aria-hidden="true" />
                      Alamat Domisili
                    </span>
                  </dt>
                  <dd className="kv-value">
                    {user?.alamat
                      ? `${user.alamat.jalan}, ${user.alamat.kota} ${user.alamat.kodePos}`
                      : '-'}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </article>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Status Token JWT</h2>
                <p className="card-subtitle">Disimpan di localStorage browser</p>
              </div>
              <KeyRound size={19} color="var(--brand-700)" aria-hidden="true" />
            </div>
            <div className="card-body form-sections" style={{ gap: '14px' }}>
              <div className="config-list">
                <div className="config-row">
                  <span className="config-key">Status Sesi</span>
                  <span
                    className="config-val"
                    style={{
                      color: expired
                        ? 'var(--status-rejected-fg)'
                        : 'var(--status-approved-fg)',
                    }}
                  >
                    {expired ? 'Kedaluwarsa' : 'Aktif'}
                  </span>
                </div>
                <div className="config-row">
                  <span className="config-key">Token (Disamarkan)</span>
                  <span className="config-val mono">{maskToken(token)}</span>
                </div>
                <div className="config-row">
                  <span className="config-key">Diterbitkan (iat)</span>
                  <span className="config-val">
                    {decodedPayload?.iat
                      ? formatDateTime(decodedPayload.iat * 1000)
                      : '-'}
                  </span>
                </div>
                <div className="config-row">
                  <span className="config-key">Kedaluwarsa (exp)</span>
                  <span className="config-val">
                    {decodedPayload?.exp
                      ? formatDateTime(decodedPayload.exp * 1000)
                      : '-'}
                  </span>
                </div>
              </div>

              <button type="button" className="btn btn-secondary" onClick={handleCopyToken}>
                {copied ? (
                  <>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Token Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    <span>Salin Bearer Token</span>
                  </>
                )}
              </button>

              <div>
                <p className="field-label" style={{ marginBottom: '6px' }}>
                  Payload JWT (Decoded untuk Inspeksi)
                </p>
                <pre className="json-preview mono">
                  {JSON.stringify(decodedPayload || {}, null, 2)}
                </pre>
              </div>
            </div>
          </article>

          <Link to="/pinjaman" className="btn btn-primary" style={{ width: '100%' }}>
            {isPetugas ? 'Kelola Data Pinjaman' : 'Lihat Pinjaman Saya'}
          </Link>
        </div>
      </section>
    </>
  );
}
