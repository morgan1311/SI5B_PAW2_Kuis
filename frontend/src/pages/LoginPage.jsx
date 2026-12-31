import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { hasErrors, validateLoginForm } from '@/utils/validation';
import FormField from '@/components/FormField';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, authNotice, clearAuthNotice } = useAuth();

  const [values, setValues] = useState({
    email: location.state?.email || '',
    password: '',
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const redirectMessage = location.state?.message;
  const successMessage = location.state?.flashMessage;

  useEffect(() => {
    return () => {
      clearAuthNotice();
    };
  }, [clearAuthNotice]);

  const allErrors = useMemo(() => validateLoginForm(values), [values]);
  const getError = (key) => (submitted || touched[key] ? allErrors[key] : undefined);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);

    if (hasErrors(allErrors)) return;

    setSubmitting(true);
    try {
      const data = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
      const defaultPath = data?.user?.role === 'anggota' ? '/pinjaman' : '/';
      const fromPath = location.state?.from?.pathname;
      const targetPath =
        data?.user?.role === 'anggota'
          ? fromPath === '/pinjaman/tambah' || fromPath === '/profil'
            ? fromPath
            : defaultPath
          : fromPath || defaultPath;
      navigate(targetPath, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Gagal login. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Masuk ke Akun</h1>
          <p className="page-description">
            Autentikasi menggunakan <strong>Axios</strong> ke endpoint{' '}
            <code className="mono">POST /api/auth/login</code> dan menyimpan{' '}
            <strong>JWT Token</strong> di browser.
          </p>
        </div>
      </div>

      <section className="form-layout-grid">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="card-header">
            <div>
              <h2 className="card-title">Form Login</h2>
              <p className="card-subtitle">
                Masuk untuk mengakses halaman wajib login dan operasi CRUD
              </p>
            </div>
            <LogIn size={19} color="var(--brand-700)" aria-hidden="true" />
          </div>

          <div className="card-body form-sections">
            {successMessage && (
              <div className="alert-box success" role="status" aria-live="polite">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}

            {(redirectMessage || authNotice) && (
              <div className="alert-box warning" role="alert">
                <Info size={18} aria-hidden="true" />
                <span>{redirectMessage || authNotice}</span>
              </div>
            )}

            {serverError && (
              <div className="alert-box danger" role="alert">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <FormField
              id="login-email"
              label="Alamat Email"
              required
              error={getError('email')}
            >
              <input
                id="login-email"
                type="email"
                className={`input${getError('email') ? ' is-invalid' : ''}`}
                placeholder="petugas@koperasi.id"
                autoComplete="email"
                value={values.email}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, email: e.target.value }));
                  if (serverError) setServerError(null);
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                aria-invalid={Boolean(getError('email'))}
              />
            </FormField>

            <FormField
              id="login-password"
              label="Kata Sandi"
              required
              error={getError('password')}
            >
              <div className="password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`input has-trailing-btn${getError('password') ? ' is-invalid' : ''}`}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  value={values.password}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, password: e.target.value }));
                    if (serverError) setServerError(null);
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  aria-invalid={Boolean(getError('password'))}
                />
                <button
                  type="button"
                  className="trailing-icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </FormField>

            <div className="form-actions" style={{ justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Belum punya akun?{' '}
                <Link
                  to="/register"
                  style={{ color: 'var(--brand-700)', fontWeight: 700 }}
                >
                  Daftar di sini
                </Link>
              </span>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <KeyRound size={17} aria-hidden="true" />
                <span>{submitting ? 'Memverifikasi...' : 'Masuk'}</span>
              </button>
            </div>
          </div>
        </form>

        <aside className="form-side-stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Hak Akses (RBAC)</h2>
                <p className="card-subtitle">Perbedaan izin berdasarkan role JWT</p>
              </div>
              <ShieldCheck size={18} color="var(--brand-700)" aria-hidden="true" />
            </div>
            <div className="card-body">
              <div className="config-list">
                <div className="config-row">
                  <span className="config-key">Belum Login</span>
                  <span className="config-val">Wajib masuk / daftar akun</span>
                </div>
                <div className="config-row">
                  <span className="config-key">Anggota (User)</span>
                  <span className="config-val">Ajukan &amp; lihat pinjaman sendiri</span>
                </div>
                <div className="config-row">
                  <span className="config-key">Petugas</span>
                  <span className="config-val" style={{ color: 'var(--brand-800)' }}>
                    Konfirmasi, Edit &amp; Hapus Data
                  </span>
                </div>
              </div>
              <p className="field-helper" style={{ marginTop: '12px' }}>
                Untuk pengujian Tugas 4, silakan daftar akun di halaman{' '}
                <Link to="/register" style={{ color: 'var(--brand-700)', fontWeight: 600 }}>
                  Registrasi Akun
                </Link>{' '}
                dengan memilih peran <strong>petugas</strong> (akses penuh) maupun{' '}
                <strong>anggota</strong>.
              </p>
            </div>
          </article>
        </aside>
      </section>
    </>
  );
}
