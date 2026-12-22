import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Code2,
  Info,
  Landmark,
  RotateCcw,
  Save,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isRequestCanceled, petugasApi, pinjamanApi } from '@/services/api';
import { formatRupiah } from '@/utils/format';
import { hasErrors, validatePinjamanForm } from '@/utils/validation';
import FormField from '@/components/FormField';
import StatusBadge from '@/components/StatusBadge';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';

const EMPTY_FORM = {
  noPinjaman: '',
  namaAnggota: '',
  jumlah: '',
  status: 'belum lunas',
  petugasId: '',
  jaminan: {
    jenis: '',
    keterangan: '',
  },
};

export default function PinjamanFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user, isPetugas } = useAuth();
  const showStatusField = isEdit && isPetugas;

  const [values, setValues] = useState(EMPTY_FORM);
  const [petugasList, setPetugasList] = useState([]);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loadingInit, setLoadingInit] = useState(true);
  const [initError, setInitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const loadInitialData = useCallback(
    async (signal) => {
      setLoadingInit(true);
      setInitError(null);
      setServerError(null);
      setTouched({});
      setSubmitted(false);
      try {
        const requests = [petugasApi.getAll(signal)];
        if (isEdit) {
          requests.push(pinjamanApi.getById(id, signal));
        }

        const [petugasData, detailData] = await Promise.all(requests);
        if (signal?.aborted) return;
        setPetugasList(Array.isArray(petugasData) ? petugasData : []);

        if (isEdit && detailData) {
          const refId =
            typeof detailData.petugasId === 'object' && detailData.petugasId
              ? detailData.petugasId._id
              : detailData.petugasId || '';

          setValues({
            noPinjaman: detailData.noPinjaman || '',
            namaAnggota: detailData.namaAnggota || '',
            jumlah: detailData.jumlah !== undefined ? String(detailData.jumlah) : '',
            status:
              String(detailData.status || '').trim().toLowerCase() === 'lunas'
                ? 'lunas'
                : 'belum lunas',
            petugasId: refId,
            jaminan: {
              jenis: detailData.jaminan?.jenis || '',
              keterangan: detailData.jaminan?.keterangan || '',
            },
          });
        } else if (!isEdit) {
          setValues({
            ...EMPTY_FORM,
            namaAnggota: user?.namaLengkap || '',
            petugasId: Array.isArray(petugasData) && petugasData.length > 0 ? petugasData[0]._id : '',
          });
        }
      } catch (err) {
        if (signal?.aborted || isRequestCanceled(err)) return;
        setInitError(err.message || 'Gagal menyiapkan data formulir.');
      } finally {
        if (!signal?.aborted) {
          setLoadingInit(false);
        }
      }
    },
    [id, isEdit, user?.namaLengkap]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadInitialData(controller.signal);
    return () => controller.abort();
  }, [loadInitialData]);

  const allErrors = useMemo(
    () => validatePinjamanForm(values, { validateStatus: showStatusField }),
    [values, showStatusField]
  );

  const getError = (key) => {
    if (submitted || touched[key]) return allErrors[key];
    return undefined;
  };

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (serverError) setServerError(null);
  };

  // Handler khusus untuk state bersarang jaminan (jaminan.jenis, jaminan.keterangan)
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
    if (isEdit) {
      loadInitialData();
    } else {
      setValues({
        ...EMPTY_FORM,
        namaAnggota: user?.namaLengkap || '',
        petugasId: petugasList[0]?._id || '',
      });
    }
    setTouched({});
    setSubmitted(false);
    setServerError(null);
  };

  const payloadPreview = {
    noPinjaman: values.noPinjaman.trim(),
    namaAnggota: values.namaAnggota.trim(),
    jumlah: values.jumlah ? Number(values.jumlah) : 0,
    ...(showStatusField ? { status: values.status } : {}),
    jaminan: {
      jenis: values.jaminan.jenis.trim(),
      keterangan: values.jaminan.keterangan.trim(),
    },
    petugasId: values.petugasId,
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);

    if (hasErrors(allErrors)) return;

    setSubmitting(true);
    try {
      const saved = isEdit
        ? await pinjamanApi.update(id, payloadPreview)
        : await pinjamanApi.create(payloadPreview);

      const targetId = saved?._id || id;
      navigate(`/pinjaman/${targetId}`, {
        replace: true,
        state: {
          flashMessage: isEdit
            ? `Data pinjaman ${saved?.noPinjaman || payloadPreview.noPinjaman} berhasil diperbarui.`
            : `Data pinjaman ${saved?.noPinjaman || payloadPreview.noPinjaman} berhasil ditambahkan.`,
        },
      });
    } catch (err) {
      const detailText =
        Array.isArray(err.detail) && err.detail.length > 0
          ? ` (${err.detail.join(', ')})`
          : '';
      const friendlyMessage =
        err.status === 409
          ? `Nomor pinjaman "${payloadPreview.noPinjaman}" sudah terdaftar. Gunakan nomor lain.`
          : `${err.message || 'Gagal menyimpan data pinjaman.'}${detailText}`;
      setServerError(friendlyMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div>
        <Link to={isEdit ? `/pinjaman/${id}` : '/pinjaman'} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{isEdit ? 'Kembali ke Detail Pinjaman' : 'Kembali ke Daftar Pinjaman'}</span>
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isEdit ? 'Edit Data Pinjaman' : 'Tambah Data Pinjaman'}
          </h1>
          <p className="page-description">
            Formulir terhubung ke{' '}
            <code className="mono">
              {isEdit ? `PUT /api/pinjaman/${id}` : 'POST /api/pinjaman'}
            </code>{' '}
            dengan validasi sisi klien dan state bersarang{' '}
            <code className="mono">jaminan.jenis</code> &amp;{' '}
            <code className="mono">jaminan.keterangan</code>.
          </p>
        </div>
      </div>

      {loadingInit && (
        <section className="card">
          <LoadingState message="Menyiapkan data petugas dan formulir pinjaman..." />
        </section>
      )}

      {!loadingInit && initError && (
        <section className="card">
          <ErrorState message={initError} onRetry={() => loadInitialData()} />
        </section>
      )}

      {!loadingInit && !initError && (
        <section className="form-layout-grid">
          <form className="card" onSubmit={handleSubmit} noValidate>
            <div className="card-header">
              <div>
                <h2 className="card-title">Formulir Transaksi Pinjaman</h2>
                <p className="card-subtitle">
                  Kolom bertanda <span className="required-mark">*</span> wajib diisi
                </p>
              </div>
              <Landmark size={19} color="var(--brand-700)" aria-hidden="true" />
            </div>

            <div className="card-body form-sections">
              {serverError && (
                <div className="alert-box danger" role="alert">
                  <AlertTriangle size={18} aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              )}

              {petugasList.length === 0 && (
                <div className="alert-box warning" role="note">
                  <AlertTriangle size={18} aria-hidden="true" />
                  <span>
                    Belum ada data petugas di basis data. Tambahkan petugas terlebih dahulu di{' '}
                    <Link to="/petugas" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                      halaman Data Petugas
                    </Link>{' '}
                    sebelum menyimpan pinjaman.
                  </span>
                </div>
              )}

              {!showStatusField && (
                <div className="alert-box info" role="note">
                  <Info size={17} aria-hidden="true" />
                  <span>
                    {isEdit ? (
                      <>
                        Status saat ini:{' '}
                        <StatusBadge status={values.status} />. Perubahan status menjadi{' '}
                        <strong>Lunas</strong> hanya dapat dikonfirmasi oleh{' '}
                        <strong>Petugas</strong>.
                      </>
                    ) : (
                      <>
                        Status pinjaman akan terisi otomatis sebagai{' '}
                        <strong>Belum Lunas</strong> dan hanya berubah menjadi{' '}
                        <strong>Lunas</strong> setelah dikonfirmasi oleh{' '}
                        <strong>Petugas</strong>.
                      </>
                    )}
                  </span>
                </div>
              )}

              <div className="form-grid-2">
                <FormField
                  id="pinj-no"
                  label="Nomor Pinjaman"
                  required
                  error={getError('noPinjaman')}
                  helper="Harus unik (contoh: PNJ-001)."
                >
                  <input
                    id="pinj-no"
                    type="text"
                    className={`input mono${getError('noPinjaman') ? ' is-invalid' : ''}`}
                    placeholder="PNJ-001"
                    value={values.noPinjaman}
                    onChange={(e) => handleChange('noPinjaman', e.target.value)}
                    onBlur={() => markTouched('noPinjaman')}
                    aria-invalid={Boolean(getError('noPinjaman'))}
                    aria-describedby={
                      getError('noPinjaman') ? 'pinj-no-error' : 'pinj-no-helper'
                    }
                  />
                </FormField>

                <FormField
                  id="pinj-anggota"
                  label="Nama Anggota"
                  required
                  error={getError('namaAnggota')}
                  helper={
                    !isEdit
                      ? 'Terisi otomatis dari akun anggota Anda yang sedang login.'
                      : undefined
                  }
                >
                  <input
                    id="pinj-anggota"
                    type="text"
                    className={`input${getError('namaAnggota') ? ' is-invalid' : ''}`}
                    placeholder="Contoh: Budi Santoso"
                    value={values.namaAnggota}
                    readOnly={!isEdit}
                    onChange={(e) => handleChange('namaAnggota', e.target.value)}
                    onBlur={() => markTouched('namaAnggota')}
                    aria-invalid={Boolean(getError('namaAnggota'))}
                    aria-describedby={
                      getError('namaAnggota')
                        ? 'pinj-anggota-error'
                        : !isEdit
                          ? 'pinj-anggota-helper'
                          : undefined
                    }
                  />
                </FormField>

                <FormField
                  id="pinj-jumlah"
                  label="Jumlah Pinjaman (Rp)"
                  required
                  error={getError('jumlah')}
                  className={showStatusField ? undefined : 'span-2'}
                  helper={
                    Number(values.jumlah) >= 0 && values.jumlah !== ''
                      ? `Terbaca: ${formatRupiah(values.jumlah)}`
                      : 'Minimal Rp 100.000.'
                  }
                >
                  <input
                    id="pinj-jumlah"
                    type="number"
                    min="0"
                    step="50000"
                    className={`input mono${getError('jumlah') ? ' is-invalid' : ''}`}
                    placeholder="5000000"
                    value={values.jumlah}
                    onChange={(e) => handleChange('jumlah', e.target.value)}
                    onBlur={() => markTouched('jumlah')}
                    aria-invalid={Boolean(getError('jumlah'))}
                    aria-describedby={
                      getError('jumlah') ? 'pinj-jumlah-error' : 'pinj-jumlah-helper'
                    }
                  />
                </FormField>

                {showStatusField && (
                  <FormField
                    id="pinj-status"
                    label="Status Pinjaman"
                    required
                    error={getError('status')}
                  >
                    <select
                      id="pinj-status"
                      className={`select${getError('status') ? ' is-invalid' : ''}`}
                      value={values.status}
                      onChange={(e) => handleChange('status', e.target.value)}
                      onBlur={() => markTouched('status')}
                      aria-invalid={Boolean(getError('status'))}
                    >
                      <option value="belum lunas">Belum Lunas</option>
                      <option value="lunas">Lunas</option>
                    </select>
                  </FormField>
                )}

                <FormField
                  id="pinj-petugas"
                  label="Petugas Penanggung Jawab (petugasId)"
                  required
                  error={getError('petugasId')}
                  className="span-2"
                >
                  <select
                    id="pinj-petugas"
                    className={`select${getError('petugasId') ? ' is-invalid' : ''}`}
                    value={values.petugasId}
                    onChange={(e) => handleChange('petugasId', e.target.value)}
                    onBlur={() => markTouched('petugasId')}
                    aria-invalid={Boolean(getError('petugasId'))}
                    aria-describedby={getError('petugasId') ? 'pinj-petugas-error' : undefined}
                  >
                    <option value="">-- Pilih Petugas --</option>
                    {petugasList.map((petugas) => (
                      <option key={petugas._id} value={petugas._id}>
                        {petugas.kode} — {petugas.nama}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <fieldset className="nested-fieldset">
                <legend className="nested-legend">
                  <Shield size={16} aria-hidden="true" />
                  <span>Data Jaminan (State Bersarang: jaminan.*)</span>
                </legend>

                {!showStatusField && (
                <div className="alert-box info" role="note">
                  <Info size={17} aria-hidden="true" />
                  <span>
                    {isEdit ? (
                      <>
                        Status saat ini:{' '}
                        <StatusBadge status={values.status} />. Perubahan status menjadi{' '}
                        <strong>Lunas</strong> hanya dapat dikonfirmasi oleh{' '}
                        <strong>Petugas</strong>.
                      </>
                    ) : (
                      <>
                        Status pinjaman akan terisi otomatis sebagai{' '}
                        <strong>Belum Lunas</strong> dan hanya berubah menjadi{' '}
                        <strong>Lunas</strong> setelah dikonfirmasi oleh{' '}
                        <strong>Petugas</strong>.
                      </>
                    )}
                  </span>
                </div>
              )}

              <div className="form-grid-2">
                  <FormField
                    id="pinj-jaminan-jenis"
                    label="Jenis Jaminan"
                    required
                    error={getError('jaminan.jenis')}
                    helper="Contoh: BPKB Motor, Sertifikat Tanah, SK Kerja"
                  >
                    <input
                      id="pinj-jaminan-jenis"
                      type="text"
                      className={`input${getError('jaminan.jenis') ? ' is-invalid' : ''}`}
                      placeholder="Contoh: BPKB Motor"
                      value={values.jaminan.jenis}
                      onChange={(e) => handleNestedChange('jaminan', 'jenis', e.target.value)}
                      onBlur={() => markTouched('jaminan.jenis')}
                      aria-invalid={Boolean(getError('jaminan.jenis'))}
                      aria-describedby={
                        getError('jaminan.jenis')
                          ? 'pinj-jaminan-jenis-error'
                          : 'pinj-jaminan-jenis-helper'
                      }
                    />
                  </FormField>

                  <FormField
                    id="pinj-jaminan-ket"
                    label="Keterangan Jaminan"
                    required
                    error={getError('jaminan.keterangan')}
                  >
                    <input
                      id="pinj-jaminan-ket"
                      type="text"
                      className={`input${getError('jaminan.keterangan') ? ' is-invalid' : ''}`}
                      placeholder="Contoh: Honda Vario 2023 a.n. Budi"
                      value={values.jaminan.keterangan}
                      onChange={(e) =>
                        handleNestedChange('jaminan', 'keterangan', e.target.value)
                      }
                      onBlur={() => markTouched('jaminan.keterangan')}
                      aria-invalid={Boolean(getError('jaminan.keterangan'))}
                      aria-describedby={
                        getError('jaminan.keterangan') ? 'pinj-jaminan-ket-error' : undefined
                      }
                    />
                  </FormField>
                </div>
              </fieldset>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleReset}
                  disabled={submitting}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Reset</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting || petugasList.length === 0}
                >
                  <Save size={17} aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Menyimpan...'
                      : isEdit
                        ? 'Simpan Perubahan'
                        : 'Simpan Pinjaman'}
                  </span>
                </button>
              </div>
            </div>
          </form>

          <aside className="form-side-stack">
            <article className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Preview Payload API</h2>
                  <p className="card-subtitle">
                    Struktur JSON bersarang sesuai skema MongoDB
                  </p>
                </div>
                <Code2 size={18} color="var(--brand-700)" aria-hidden="true" />
              </div>
              <div className="card-body">
                <pre className="json-preview mono">
                  {JSON.stringify(payloadPreview, null, 2)}
                </pre>
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Status Validasi</h2>
                  <p className="card-subtitle">Pengecekan sebelum kirim ke server</p>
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
                  <div className="config-row">
                    <span className="config-key">jaminan.jenis</span>
                    <span className="config-val">{values.jaminan.jenis || '-'}</span>
                  </div>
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
      )}
    </>
  );
}
