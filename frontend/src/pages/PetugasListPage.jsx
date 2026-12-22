import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isRequestCanceled, petugasApi, pinjamanApi } from '@/services/api';
import { formatRupiah } from '@/utils/format';
import { hasErrors, validatePetugasForm } from '@/utils/validation';
import FormField from '@/components/FormField';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import EmptyState from '@/components/EmptyState';
import ConfirmDialog from '@/components/ConfirmDialog';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const INITIAL_PETUGAS_FORM = { kode: '', nama: '' };

export default function PetugasListPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isPetugas } = useAuth();

  const [petugasList, setPetugasList] = useState([]);
  const [pinjamanList, setPinjamanList] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State form tambah/edit petugas (POST /api/petugas & PUT /api/petugas/:id)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(INITIAL_PETUGAS_FORM);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Delete dialog (petugas only)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const [petugasData, pinjamanData] = await Promise.all([
        petugasApi.getAll(signal),
        pinjamanApi.getAll({}, signal),
      ]);
      if (signal?.aborted) return;
      setPetugasList(Array.isArray(petugasData) ? petugasData : []);
      setPinjamanList(Array.isArray(pinjamanData) ? pinjamanData : []);
    } catch (err) {
      if (signal?.aborted || isRequestCanceled(err)) return;
      setError(err.message || 'Gagal memuat daftar petugas.');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const formErrors = useMemo(() => validatePetugasForm(formValues), [formValues]);
  const getFormError = (key) => (submitted || touched[key] ? formErrors[key] : undefined);

  const requireAuthOrRedirect = () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/petugas' },
          message: 'Silakan login terlebih dahulu untuk menambah atau mengubah data petugas.',
        },
      });
      return false;
    }
    return true;
  };

  const openCreateForm = () => {
    if (!requireAuthOrRedirect()) return;
    if (showForm && !editingId) {
      closeForm();
      return;
    }
    setEditingId(null);
    setFormValues(INITIAL_PETUGAS_FORM);
    setTouched({});
    setSubmitted(false);
    setSubmitError(null);
    setShowForm(true);
  };

  const openEditForm = (petugas) => {
    if (!requireAuthOrRedirect()) return;
    setEditingId(petugas._id);
    setFormValues({ kode: petugas.kode || '', nama: petugas.nama || '' });
    setTouched({});
    setSubmitted(false);
    setSubmitError(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormValues(INITIAL_PETUGAS_FORM);
    setTouched({});
    setSubmitted(false);
    setSubmitError(null);
  };

  const handleSavePetugas = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setSubmitError(null);
    setSuccessMsg(null);

    if (hasErrors(formErrors)) return;

    setSubmitting(true);
    try {
      const payload = {
        kode: formValues.kode.trim().toUpperCase(),
        nama: formValues.nama.trim(),
      };
      if (editingId) {
        const updated = await petugasApi.update(editingId, payload);
        setSuccessMsg(`Petugas ${updated.kode} — ${updated.nama} berhasil diperbarui.`);
      } else {
        const created = await petugasApi.create(payload);
        setSuccessMsg(`Petugas ${created.kode} — ${created.nama} berhasil ditambahkan.`);
      }
      closeForm();
      await loadData();
    } catch (err) {
      setSubmitError(
        err.status === 409
          ? `Kode petugas "${formValues.kode.trim().toUpperCase()}" sudah terdaftar.`
          : err.message || 'Gagal menyimpan data petugas.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setSuccessMsg(null);
    setSubmitError(null);
    try {
      await petugasApi.remove(deleteTarget._id);
      setSuccessMsg(`Petugas ${deleteTarget.kode} — ${deleteTarget.nama} berhasil dihapus.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setSubmitError(err.message || 'Gagal menghapus data petugas.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const metricsByPetugas = useMemo(() => {
    const map = new Map();
    pinjamanList.forEach((p) => {
      const id =
        typeof p.petugasId === 'object' && p.petugasId ? p.petugasId._id : p.petugasId;
      if (!id) return;
      const current = map.get(id) || { count: 0, total: 0 };
      current.count += 1;
      current.total += Number(p.jumlah) || 0;
      map.set(id, current);
    });
    return map;
  }, [pinjamanList]);

  const filteredPetugas = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return petugasList;
    return petugasList.filter(
      (p) =>
        String(p.nama || '').toLowerCase().includes(q) ||
        String(p.kode || '').toLowerCase().includes(q)
    );
  }, [petugasList, keyword]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daftar Petugas Koperasi</h1>
          <p className="page-description">
            Data referensi dari <code className="mono">GET /api/petugas</code> dengan CRUD
            terproteksi JWT (<strong>hapus khusus Petugas</strong>).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={openCreateForm}>
            {showForm && !editingId ? (
              <X size={16} aria-hidden="true" />
            ) : (
              <Plus size={17} aria-hidden="true" />
            )}
            <span>{showForm && !editingId ? 'Tutup Form' : 'Tambah Petugas'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadData()}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="alert-box success" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {submitError && !showForm && (
        <div className="alert-box danger" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      {!isPetugas && (
        <div className="alert-box info" role="note">
          <Lock size={17} aria-hidden="true" />
          <span>
            {isAuthenticated
              ? 'Tombol Hapus petugas hanya tersedia untuk akun dengan peran Petugas.'
              : 'Login diperlukan untuk menambah atau mengubah data petugas (hapus khusus Petugas).'}
          </span>
        </div>
      )}

      {showForm && (
        <form className="card" onSubmit={handleSavePetugas} noValidate>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {editingId ? 'Edit Data Petugas' : 'Tambah Petugas Baru'}
              </h2>
              <p className="card-subtitle">
                Mengirim data dengan Bearer JWT ke{' '}
                <code className="mono">
                  {editingId ? `PUT /api/petugas/${editingId}` : 'POST /api/petugas'}
                </code>
              </p>
            </div>
          </div>
          <div className="card-body form-sections">
            {submitError && (
              <div className="alert-box danger" role="alert">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="form-grid-2">
              <FormField
                id="ptg-kode"
                label="Kode Petugas"
                required
                error={getFormError('kode')}
                helper="Otomatis huruf kapital (contoh: PTG01)."
              >
                <input
                  id="ptg-kode"
                  type="text"
                  className={`input mono${getFormError('kode') ? ' is-invalid' : ''}`}
                  placeholder="PTG01"
                  value={formValues.kode}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      kode: e.target.value.toUpperCase(),
                    }))
                  }
                  onBlur={() => setTouched((prev) => ({ ...prev, kode: true }))}
                  aria-invalid={Boolean(getFormError('kode'))}
                />
              </FormField>

              <FormField
                id="ptg-nama"
                label="Nama Lengkap Petugas"
                required
                error={getFormError('nama')}
              >
                <input
                  id="ptg-nama"
                  type="text"
                  className={`input${getFormError('nama') ? ' is-invalid' : ''}`}
                  placeholder="Contoh: Siti Rahmawati"
                  value={formValues.nama}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, nama: e.target.value }))
                  }
                  onBlur={() => setTouched((prev) => ({ ...prev, nama: true }))}
                  aria-invalid={Boolean(getFormError('nama'))}
                />
              </FormField>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeForm}
                disabled={submitting}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Save size={16} aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Menyimpan...'
                    : editingId
                      ? 'Simpan Perubahan'
                      : 'Simpan Petugas'}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      <section className="card">
        <div className="card-header">
          <div className="field" style={{ flex: '1', maxWidth: '380px' }}>
            <label className="field-label" htmlFor="search-petugas">
              Cari Kode atau Nama Petugas
            </label>
            <div className="input-wrap">
              <Search size={16} className="input-icon" aria-hidden="true" />
              <input
                id="search-petugas"
                type="search"
                className="input has-icon"
                placeholder="Contoh: PTG01 atau Andi..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
          </div>
          <span className="card-subtitle">
            Total: <strong>{filteredPetugas.length}</strong> petugas
          </span>
        </div>
      </section>

      {loading && (
        <section className="card">
          <LoadingState message="Memuat daftar petugas dari /api/petugas..." />
        </section>
      )}

      {!loading && error && (
        <section className="card">
          <ErrorState message={error} onRetry={() => loadData()} />
        </section>
      )}

      {!loading && !error && filteredPetugas.length === 0 && (
        <section className="card">
          <EmptyState
            title="Data Petugas Tidak Ditemukan"
            message={
              keyword
                ? 'Tidak ada petugas yang sesuai dengan kata kunci pencarian.'
                : 'Belum ada data petugas yang tersimpan pada basis data.'
            }
          />
        </section>
      )}

      {!loading && !error && filteredPetugas.length > 0 && (
        <section className="petugas-grid" aria-label="Kartu daftar petugas">
          {filteredPetugas.map((petugas) => {
            const metric = metricsByPetugas.get(petugas._id) || { count: 0, total: 0 };
            return (
              <article key={petugas._id} className="petugas-card">
                <div className="petugas-head">
                  <span className="avatar-circle" aria-hidden="true">
                    {getInitials(petugas.nama)}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <span className="code-chip mono">{petugas.kode}</span>
                    <h2 className="petugas-name" style={{ marginTop: '6px' }}>
                      {petugas.nama}
                    </h2>
                  </div>
                </div>

                <div className="petugas-metrics">
                  <div>
                    <div className="cell-sub">Pinjaman Ditangani</div>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {metric.count} transaksi
                    </strong>
                  </div>
                  <div className="text-right">
                    <div className="cell-sub">Total Nominal</div>
                    <strong style={{ color: 'var(--brand-800)' }}>
                      {formatRupiah(metric.total)}
                    </strong>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Link to={`/petugas/${petugas._id}`} className="btn btn-secondary">
                    <span>Lihat Detail &amp; Pinjaman</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ flex: 1, border: '1px solid var(--border-subtle)' }}
                      onClick={() => openEditForm(petugas)}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    {isPetugas && (
                      <button
                        type="button"
                        className="btn btn-ghost-danger"
                        style={{ flex: 1, border: '1px solid var(--status-rejected-border)' }}
                        onClick={() => setDeleteTarget(petugas)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Petugas"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus petugas ${deleteTarget.kode} — ${deleteTarget.nama}?`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
