import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Pencil,
  Shield,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isRequestCanceled, pinjamanApi } from '@/services/api';
import { formatDateTime, formatRupiah } from '@/utils/format';
import StatusBadge from '@/components/StatusBadge';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import ConfirmDialog from '@/components/ConfirmDialog';

export default function PinjamanDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isPetugas } = useAuth();
  const [flashMessage, setFlashMessage] = useState(location.state?.flashMessage || null);

  const [pinjaman, setPinjaman] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [confirmLunasOpen, setConfirmLunasOpen] = useState(false);
  const [confirmingLunas, setConfirmingLunas] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setFlashMessage(location.state?.flashMessage || null);
    setDeleteError(null);
    setConfirmLunasOpen(false);
    setConfirmOpen(false);
  }, [id, location.state?.flashMessage]);

  const loadDetail = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await pinjamanApi.getById(id, signal);
        if (signal?.aborted) return;
        setPinjaman(data);
      } catch (err) {
        if (signal?.aborted || isRequestCanceled(err)) return;
        setError(err.message || 'Gagal memuat detail pinjaman.');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadDetail(controller.signal);
    return () => controller.abort();
  }, [loadDetail]);

  const handleConfirmLunas = async () => {
    if (!pinjaman) return;
    setConfirmingLunas(true);
    setDeleteError(null);
    setFlashMessage(null);
    try {
      const updated = await pinjamanApi.update(pinjaman._id, { status: 'lunas' });
      setPinjaman((prev) => ({
        ...prev,
        status: updated?.status || 'lunas',
      }));
      setFlashMessage(`Status pinjaman ${pinjaman.noPinjaman} berhasil dikonfirmasi menjadi Lunas.`);
      setConfirmLunasOpen(false);
    } catch (err) {
      setDeleteError(err.message || 'Gagal mengonfirmasi status pinjaman.');
      setConfirmLunasOpen(false);
    } finally {
      setConfirmingLunas(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pinjaman) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await pinjamanApi.remove(pinjaman._id);
      navigate('/pinjaman', {
        replace: true,
        state: {
          flashMessage: `Pinjaman ${pinjaman.noPinjaman} berhasil dihapus.`,
        },
      });
    } catch (err) {
      setDeleteError(err.message || 'Gagal menghapus data pinjaman.');
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div>
        <Link to="/pinjaman" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke Daftar Pinjaman</span>
        </Link>
      </div>

      {loading && (
        <section className="card">
          <LoadingState message="Memuat detail pinjaman dan relasi petugas..." />
        </section>
      )}

      {!loading && error && (
        <section className="card">
          <ErrorState
            title="Detail Pinjaman Tidak Dapat Dimuat"
            message={error}
            onRetry={() => loadDetail()}
          />
        </section>
      )}

      {flashMessage && (
        <div className="alert-box success" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{flashMessage}</span>
        </div>
      )}

      {deleteError && (
        <div className="alert-box danger" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{deleteError}</span>
        </div>
      )}

      {!loading && !error && pinjaman && (
        <>
          <div className="page-header">
            <div>
              <span className="code-chip mono" style={{ marginBottom: '10px' }}>
                {pinjaman.noPinjaman}
              </span>
              <h1 className="page-title">{pinjaman.namaAnggota}</h1>
              <p className="page-description">
                Endpoint detail: <code className="mono">GET /api/pinjaman/{pinjaman._id}</code>{' '}
                (dengan <code className="mono">populate(&apos;petugasId&apos;)</code>)
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <StatusBadge status={pinjaman.status} />
              {isPetugas &&
                String(pinjaman.status || '').trim().toLowerCase() !== 'lunas' && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setConfirmLunasOpen(true)}
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Konfirmasi Lunas</span>
                  </button>
                )}
              {isPetugas && (
                <Link to={`/pinjaman/${pinjaman._id}/edit`} className="btn btn-secondary">
                  <Pencil size={15} aria-hidden="true" />
                  <span>Edit Pinjaman</span>
                </Link>
              )}
              {isPetugas && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>

          <section className="two-col-grid">
            <article className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Informasi Transaksi Pinjaman</h2>
                  <p className="card-subtitle">Atribut utama dokumen pinjaman</p>
                </div>
                <FileText size={19} color="var(--brand-700)" aria-hidden="true" />
              </div>
              <div className="card-body">
                <dl className="kv-list">
                  <div className="kv-item">
                    <dt className="kv-label">ID Dokumen</dt>
                    <dd className="kv-value mono">{pinjaman._id}</dd>
                  </div>
                  <div className="kv-item">
                    <dt className="kv-label">Nomor Pinjaman</dt>
                    <dd className="kv-value mono">{pinjaman.noPinjaman}</dd>
                  </div>
                  <div className="kv-item">
                    <dt className="kv-label">Nama Anggota</dt>
                    <dd className="kv-value">{pinjaman.namaAnggota}</dd>
                  </div>
                  <div className="kv-item">
                    <dt className="kv-label">Jumlah Pinjaman</dt>
                    <dd
                      className="kv-value"
                      style={{ fontSize: '1.35rem', color: 'var(--brand-800)' }}
                    >
                      {formatRupiah(pinjaman.jumlah)}
                    </dd>
                  </div>
                  <div className="kv-item">
                    <dt className="kv-label">Tanggal Dibuat</dt>
                    <dd className="kv-value">{formatDateTime(pinjaman.createdAt)}</dd>
                  </div>
                </dl>
              </div>
            </article>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <article className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Data Jaminan</h2>
                    <p className="card-subtitle">Subdocument (Embedding)</p>
                  </div>
                  <Shield size={19} color="var(--brand-700)" aria-hidden="true" />
                </div>
                <div className="card-body">
                  <dl className="kv-list">
                    <div className="kv-item">
                      <dt className="kv-label">Jenis Jaminan</dt>
                      <dd className="kv-value">{pinjaman.jaminan?.jenis || '-'}</dd>
                    </div>
                    <div className="kv-item">
                      <dt className="kv-label">Keterangan Jaminan</dt>
                      <dd className="kv-value">{pinjaman.jaminan?.keterangan || '-'}</dd>
                    </div>
                  </dl>
                </div>
              </article>

              <article className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Petugas Penanggung Jawab</h2>
                    <p className="card-subtitle">Referensi (Populated Object)</p>
                  </div>
                  <UserCheck size={19} color="var(--brand-700)" aria-hidden="true" />
                </div>
                <div className="card-body">
                  {pinjaman.petugasId && typeof pinjaman.petugasId === 'object' ? (
                    <>
                      <dl className="kv-list" style={{ marginBottom: '16px' }}>
                        <div className="kv-item">
                          <dt className="kv-label">Kode Petugas</dt>
                          <dd className="kv-value">
                            <span className="code-chip mono">{pinjaman.petugasId.kode}</span>
                          </dd>
                        </div>
                        <div className="kv-item">
                          <dt className="kv-label">Nama Petugas</dt>
                          <dd className="kv-value">{pinjaman.petugasId.nama}</dd>
                        </div>
                      </dl>
                      {isPetugas && (
                        <Link
                          to={`/petugas/${pinjaman.petugasId._id}`}
                          className="btn btn-secondary"
                          style={{ width: '100%' }}
                        >
                          <span>Lihat Profil Petugas</span>
                          <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                      )}
                    </>
                  ) : (
                    <p className="state-message">Data petugas tidak tersedia.</p>
                  )}
                </div>
              </article>
            </div>
          </section>

          <ConfirmDialog
            open={confirmLunasOpen}
            title="Konfirmasi Status Lunas"
            description={`Konfirmasi bahwa pinjaman ${pinjaman.noPinjaman} atas nama ${pinjaman.namaAnggota} sudah Lunas?`}
            confirmLabel="Ya, Konfirmasi Lunas"
            loadingLabel="Mengonfirmasi..."
            tone="primary"
            loading={confirmingLunas}
            onConfirm={handleConfirmLunas}
            onCancel={() => setConfirmLunasOpen(false)}
          />

          <ConfirmDialog
            open={confirmOpen}
            title="Hapus Data Pinjaman"
            description={`Apakah Anda yakin ingin menghapus transaksi ${pinjaman.noPinjaman} atas nama ${pinjaman.namaAnggota}?`}
            loadingLabel="Menghapus..."
            loading={deleting}
            onConfirm={handleConfirmDelete}
            onCancel={() => setConfirmOpen(false)}
          />
        </>
      )}
    </>
  );
}
