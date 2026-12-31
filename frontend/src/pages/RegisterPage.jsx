import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  MapPin,
  RotateCcw,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import FormField from '@/components/FormField';
import {
  getPasswordStrength,
  hasErrors,
  validateRegisterForm,
} from '@/utils/validation';

const INITIAL_FORM = {
  namaLengkap: '',
  email: '',
  noTelepon: '',
  peran: 'anggota',
  kode: '',
  password: '',
  konfirmasiPassword: '',
  alamat: {
    jalan: '',
    kota: '',
    kodePos: '',
  },
  setujuSyarat: false,
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [values, setValues] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [registeredData, setRegisteredData] = useState(null);

  const isPetugasRole = values.peran === 'petugas';
  const allErrors = useMemo(() => validateRegisterForm(values), [values]);
  const passwordStrength = useMemo(
    () => getPasswordStrength(values.password),
    [values.password]
  );

  const getError = (key) => {
    if (submitted || touched[key]) {
      return allErrors[key];
    }
    return undefined;
  };

  const handleChange = (field, value) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (serverError) setServerError(null);
  };

  // Handler khusus untuk state bersarang (contoh: alamat.jalan, alamat.kota, alamat.kodePos)
  const handleNestedChange = (group, field, value) => {
    setValues((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [field]: value,
      },
    }));
    if (serverError) setServerError(null);
  };

  const markTouched = (key) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const handleReset = () => {
    setValues(INITIAL_FORM);
    setTouched({});
    setSubmitted(false);
    setServerError(null);
    setRegisteredData(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);

    if (hasErrors(allErrors)) {
      setRegisteredData(null);
      return;
    }

    const payload = {
      namaLengkap: values.namaLengkap.trim(),
      email: values.email.trim().toLowerCase(),
      noTelepon: values.noTelepon.trim().replace(/[\s-]/g, ''),
      password: values.password,
      role: values.peran,
      ...(isPetugasRole
        ? {
            kode: values.kode.trim().toUpperCase(),
          }
        : {
            alamat: {
              jalan: values.alamat.jalan.trim(),
              kota: values.alamat.kota.trim(),
              kodePos: values.alamat.kodePos.trim(),
            },
          }),
    };

    setSubmitting(true);
    try {
      const response = await register(payload);
      setRegisteredData(response.user || payload);
      if (response.token) {
        const defaultPath = response.user?.role === 'anggota' ? '/pinjaman' : '/';
        navigate(defaultPath, { replace: true });
      }
    } catch (err) {
      setServerError(err.message || 'Gagal mendaftarkan akun ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewState = {
    namaLengkap: values.namaLengkap,
    email: values.email,
    noTelepon: values.noTelepon,
    role: values.peran,
    ...(isPetugasRole ? { kode: values.kode } : {}),
    password: values.password ? '•'.repeat(Math.min(values.password.length, 10)) : '',
    ...(isPetugasRole ? {} : { alamat: values.alamat }),
    setujuSyarat: values.setujuSyarat,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Registrasi Akun</h1>
          <p className="page-description">
            Formulir pendaftaran akun terhubung ke{' '}
            <code className="mono">POST /api/auth/register</code> (Axios + bcrypt + JWT)
            dengan validasi sisi klien. State bersarang{' '}
            <code className="mono">alamat.*</code> hanya diperlukan untuk peran{' '}
            <strong>Anggota</strong>.
          </p>
        </div>
        <Link to="/login" className="btn btn-secondary">
          Sudah punya akun? Masuk
        </Link>
      </div>

      {registeredData && (
        <div className="alert-box success" role="status" aria-live="polite">
          <CheckCircle2 size={20} aria-hidden="true" />
          <div style={{ flex: 1 }}>
            <strong>Registrasi berhasil disimpan!</strong>
            <p style={{ marginTop: '4px', fontSize: '0.88rem' }}>
              Akun <strong>{registeredData.namaLengkap}</strong> (
              <span className="mono">{registeredData.email}</span>) berhasil dibuat.
            </p>
          </div>
          <Link to="/login" className="btn btn-primary">
            Lanjut Login
          </Link>
        </div>
      )}

      <section className="form-layout-grid">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="card-header">
            <div>
              <h2 className="card-title">Data Pendaftaran Pengguna</h2>
              <p className="card-subtitle">
                Kolom bertanda <span className="required-mark">*</span> wajib diisi
              </p>
            </div>
            <UserPlus size={19} color="var(--brand-700)" aria-hidden="true" />
          </div>

          <div className="card-body form-sections">
            {serverError && (
              <div className="alert-box danger" role="alert">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="form-grid-2">
              <FormField
                id="reg-nama"
                label="Nama Lengkap"
                required
                error={getError('namaLengkap')}
              >
                <input
                  id="reg-nama"
                  type="text"
                  className={`input${getError('namaLengkap') ? ' is-invalid' : ''}`}
                  placeholder="Contoh: Muhammad Ammar Shadiq"
                  value={values.namaLengkap}
                  onChange={(e) => handleChange('namaLengkap', e.target.value)}
                  onBlur={() => markTouched('namaLengkap')}
                  aria-invalid={Boolean(getError('namaLengkap'))}
                  aria-describedby={getError('namaLengkap') ? 'reg-nama-error' : undefined}
                />
              </FormField>

              <FormField
                id="reg-peran"
                label="Peran Akun (Role RBAC)"
                required
                error={getError('peran')}
                helper="Pilih Petugas untuk akses penuh & hak hapus data."
              >
                <select
                  id="reg-peran"
                  className={`select${getError('peran') ? ' is-invalid' : ''}`}
                  value={values.peran}
                  onChange={(e) => handleChange('peran', e.target.value)}
                  onBlur={() => markTouched('peran')}
                  aria-invalid={Boolean(getError('peran'))}
                >
                  <option value="anggota">Anggota Koperasi (Tanpa Hapus)</option>
                  <option value="petugas">Petugas (Akses Penuh)</option>
                </select>
              </FormField>

              {isPetugasRole && (
                <FormField
                  id="reg-kode"
                  label="Kode Petugas"
                  required
                  error={getError('kode')}
                  helper="Otomatis huruf kapital (contoh: PTG01). Disimpan ke akun & data petugas di MongoDB."
                  className="span-2"
                >
                  <input
                    id="reg-kode"
                    type="text"
                    className={`input mono${getError('kode') ? ' is-invalid' : ''}`}
                    placeholder="Contoh: PTG01"
                    value={values.kode}
                    onChange={(e) => handleChange('kode', e.target.value.toUpperCase())}
                    onBlur={() => markTouched('kode')}
                    aria-invalid={Boolean(getError('kode'))}
                    aria-describedby={getError('kode') ? 'reg-kode-error' : 'reg-kode-helper'}
                  />
                </FormField>
              )}

              <FormField
                id="reg-email"
                label="Alamat Email"
                required
                error={getError('email')}
              >
                <input
                  id="reg-email"
                  type="email"
                  className={`input${getError('email') ? ' is-invalid' : ''}`}
                  placeholder="contoh@koperasi.id"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => markTouched('email')}
                  aria-invalid={Boolean(getError('email'))}
                  aria-describedby={getError('email') ? 'reg-email-error' : undefined}
                />
              </FormField>

              <FormField
                id="reg-telepon"
                label="Nomor Telepon (WhatsApp)"
                required
                error={getError('noTelepon')}
                helper="Awali dengan 08, 628, atau +628."
              >
                <input
                  id="reg-telepon"
                  type="tel"
                  className={`input${getError('noTelepon') ? ' is-invalid' : ''}`}
                  placeholder="081234567890"
                  value={values.noTelepon}
                  onChange={(e) => handleChange('noTelepon', e.target.value)}
                  onBlur={() => markTouched('noTelepon')}
                  aria-invalid={Boolean(getError('noTelepon'))}
                  aria-describedby={
                    getError('noTelepon') ? 'reg-telepon-error' : 'reg-telepon-helper'
                  }
                />
              </FormField>

              <FormField
                id="reg-password"
                label="Kata Sandi"
                required
                error={getError('password')}
                helper="Minimal 8 karakter, ada huruf kapital & angka."
              >
                <div className="password-wrap">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`input has-trailing-btn${getError('password') ? ' is-invalid' : ''}`}
                    placeholder="Minimal 8 karakter"
                    autoComplete="new-password"
                    value={values.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    onBlur={() => markTouched('password')}
                    aria-invalid={Boolean(getError('password'))}
                    aria-describedby={
                      getError('password') ? 'reg-password-error' : 'reg-password-helper'
                    }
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

                {values.password && (
                  <div className="strength-meter" aria-live="polite">
                    <div className="strength-track">
                      <div
                        className={`strength-fill ${passwordStrength.tone}`}
                        style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                      />
                    </div>
                    <span className="strength-label">
                      Kekuatan: <strong>{passwordStrength.label}</strong>
                    </span>
                  </div>
                )}
              </FormField>

              <FormField
                id="reg-konfirmasi"
                label="Konfirmasi Kata Sandi"
                required
                error={getError('konfirmasiPassword')}
              >
                <div className="password-wrap">
                  <input
                    id="reg-konfirmasi"
                    type={showConfirm ? 'text' : 'password'}
                    className={`input has-trailing-btn${
                      getError('konfirmasiPassword') ? ' is-invalid' : ''
                    }`}
                    placeholder="Ulangi kata sandi"
                    autoComplete="new-password"
                    value={values.konfirmasiPassword}
                    onChange={(e) => handleChange('konfirmasiPassword', e.target.value)}
                    onBlur={() => markTouched('konfirmasiPassword')}
                    aria-invalid={Boolean(getError('konfirmasiPassword'))}
                    aria-describedby={
                      getError('konfirmasiPassword') ? 'reg-konfirmasi-error' : undefined
                    }
                  />
                  <button
                    type="button"
                    className="trailing-icon-btn"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm
                        ? 'Sembunyikan konfirmasi kata sandi'
                        : 'Lihat konfirmasi kata sandi'
                    }
                  >
                    {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </FormField>
            </div>

            {!isPetugasRole && (
              <fieldset className="nested-fieldset">
                <legend className="nested-legend">
                  <MapPin size={16} aria-hidden="true" />
                  <span>Alamat Domisili (State Bersarang: alamat.*)</span>
                </legend>

                <div className="form-grid-2">
                  <FormField
                    id="reg-jalan"
                    label="Jalan / Nomor Rumah"
                    required
                    error={getError('alamat.jalan')}
                    className="span-2"
                  >
                    <input
                      id="reg-jalan"
                      type="text"
                      className={`input${getError('alamat.jalan') ? ' is-invalid' : ''}`}
                      placeholder="Contoh: Jl. Sudirman No. 123, RT 02/RW 04"
                      value={values.alamat.jalan}
                      onChange={(e) => handleNestedChange('alamat', 'jalan', e.target.value)}
                      onBlur={() => markTouched('alamat.jalan')}
                      aria-invalid={Boolean(getError('alamat.jalan'))}
                      aria-describedby={getError('alamat.jalan') ? 'reg-jalan-error' : undefined}
                    />
                  </FormField>

                  <FormField
                    id="reg-kota"
                    label="Kota / Kabupaten"
                    required
                    error={getError('alamat.kota')}
                    helper="Tersimpan pada state values.alamat.kota"
                  >
                    <input
                      id="reg-kota"
                      type="text"
                      className={`input${getError('alamat.kota') ? ' is-invalid' : ''}`}
                      placeholder="Contoh: Palembang"
                      value={values.alamat.kota}
                      onChange={(e) => handleNestedChange('alamat', 'kota', e.target.value)}
                      onBlur={() => markTouched('alamat.kota')}
                      aria-invalid={Boolean(getError('alamat.kota'))}
                      aria-describedby={
                        getError('alamat.kota') ? 'reg-kota-error' : 'reg-kota-helper'
                      }
                    />
                  </FormField>

                  <FormField
                    id="reg-kodepos"
                    label="Kode Pos"
                    required
                    error={getError('alamat.kodePos')}
                    helper="Tepat 5 digit angka."
                  >
                    <input
                      id="reg-kodepos"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      className={`input mono${getError('alamat.kodePos') ? ' is-invalid' : ''}`}
                      placeholder="Contoh: 30121"
                      value={values.alamat.kodePos}
                      onChange={(e) =>
                        handleNestedChange('alamat', 'kodePos', e.target.value.replace(/\D/g, ''))
                      }
                      onBlur={() => markTouched('alamat.kodePos')}
                      aria-invalid={Boolean(getError('alamat.kodePos'))}
                      aria-describedby={
                        getError('alamat.kodePos') ? 'reg-kodepos-error' : 'reg-kodepos-helper'
                      }
                    />
                  </FormField>
                </div>
              </fieldset>
            )}

            <div>
              <label className="checkbox-row" htmlFor="reg-setuju">
                <input
                  id="reg-setuju"
                  type="checkbox"
                  checked={values.setujuSyarat}
                  onChange={(e) => {
                    handleChange('setujuSyarat', e.target.checked);
                    markTouched('setujuSyarat');
                  }}
                  aria-invalid={Boolean(getError('setujuSyarat'))}
                />
                <span>
                  Saya menyetujui bahwa data pendaftaran yang diisi adalah benar dan sesuai
                  ketentuan Koperasi Simpan Pinjam.
                </span>
              </label>
              {getError('setujuSyarat') && (
                <p className="field-error" role="alert" style={{ marginTop: '6px' }}>
                  <span>{getError('setujuSyarat')}</span>
                </p>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={submitting}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>Reset Form</span>
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <UserPlus size={17} aria-hidden="true" />
                <span>{submitting ? 'Mendaftarkan...' : 'Daftar & Masuk'}</span>
              </button>
            </div>
          </div>
        </form>

        <aside className="form-side-stack">
          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Preview State Bersarang</h2>
                <p className="card-subtitle">Pembaruan real-time object React state</p>
              </div>
              <Code2 size={18} color="var(--brand-700)" aria-hidden="true" />
            </div>
            <div className="card-body">
              <pre className="json-preview mono">{JSON.stringify(previewState, null, 2)}</pre>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Status Validasi</h2>
                <p className="card-subtitle">Ringkasan aturan sisi klien</p>
              </div>
            </div>
            <div className="card-body">
              <div className="config-list">
                <div className="config-row">
                  <span className="config-key">Jumlah Error Aktif</span>
                  <span className="config-val mono">
                    {Object.keys(allErrors).length} field
                  </span>
                </div>
                {isPetugasRole ? (
                  <div className="config-row">
                    <span className="config-key">Kode Petugas</span>
                    <span className="config-val mono">{values.kode || '-'}</span>
                  </div>
                ) : (
                  <div className="config-row">
                    <span className="config-key">State alamat.kota</span>
                    <span className="config-val">{values.alamat.kota || '-'}</span>
                  </div>
                )}
                <div className="config-row">
                  <span className="config-key">Status Form</span>
                  <span
                    className="config-val"
                    style={{
                      color: hasErrors(allErrors)
                        ? 'var(--status-pending-fg)'
                        : 'var(--status-approved-fg)',
                    }}
                  >
                    {hasErrors(allErrors) ? 'Belum Valid' : 'Siap Dikirim'}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </>
  );
}
