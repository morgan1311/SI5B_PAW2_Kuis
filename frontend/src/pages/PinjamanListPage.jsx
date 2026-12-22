import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isRequestCanceled, petugasApi, pinjamanApi } from '@/services/api';
import { formatDate, formatRupiah } from '@/utils/format';
import StatusBadge from '@/components/StatusBadge';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import EmptyState from '@/components/EmptyState';
import ConfirmDialog from '@/components/ConfirmDialog';

export default function PinjamanListPage() {
  const location = useLocation();
  const { user, isAuthenticated, isAnggota, isPetugas } = useAuth();

  const [pinjamanList, setPinjamanList] = useState([]);
  const [petugasList, setPetugasList] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [flashMessage, setFlashMessage] = useState(location.state?.flashMessage || null);
  const [actionError, setActionError] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const [pinjamanData, petugasData] = await Promise.all([
          pinjamanApi.getAll(
            {
              status: statusFilter || undefined,
              sort: sortOrder || undefined,
            },
            signal
          ),
          petugasApi.getAll(signal),
        ]);
        if (signal?.aborted) return;
        setPinjamanList(Array.isArray(pinjamanData) ? pinjamanData : []);
        setPetugasList(Array.isArray(petugasData) ? petugasData : []);
      } catch (err) {
        if (signal?.aborted || isRequestCanceled(err)) return;
        setError(err.message || 'Gagal mengambil daftar pinjaman.');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [statusFilter, sortOrder]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData, user?.id, user?.role]);

  const petugasMap = useMemo(() => {
    const map = new Map();
    petugasList.forEach((p) => {
      map.set(p._id, p);
    });
    return map;
  }, [petugasList]);

  const filteredRows = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return pinjamanList;

    return pinjamanList.filter((item) => {
      const noPinjaman = String(item.noPinjaman || '').toLowerCase();
      const namaAnggota = String(item.namaAnggota || '').toLowerCase();
      const jaminanJenis = String(item.jaminan?.jenis || '').toLowerCase();
      const jaminanKet = String(item.jaminan?.keterangan || '').toLowerCase();
      return (
        noPinjaman.includes(q) ||
        namaAnggota.includes(q) ||
        jaminanJenis.includes(q) ||
        jaminanKet.includes(q)
      );
    });
  }, [pinjamanList, keyword]);

  const totalNominalFiltered = useMemo(() => {
    return filteredRows.reduce((sum, item) => sum + (Number(item.jumlah) || 0), 0);
  }, [filteredRows]);

  const handleReset = () => {
    setStatusFilter('');
    setSortOrder('');
    setKeyword('');
  };

  const handleConfirmLunas = async () => {
    if (!confirmTarget) return;
    setConfirming(true);
    setActionError(null);
    setFlashMessage(null);
    try {
      await pinjamanApi.update(confirmTarget._id, { status: 'lunas' });
      setFlashMessage(
        `Status pinjaman ${confirmTarget.noPinjaman} (${confirmTarget.namaAnggota}) berhasil dikonfirmasi menjadi Lunas.`
      );
      setConfirmTarget(null);
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Gagal mengonfirmasi status pinjaman.');
      setConfirmTarget(null);
    } finally {
      setConfirming(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError(null);
    setFlashMessage(null);
    try {
      await pinjamanApi.remove(deleteTarget._id);
      setFlashMessage(`Pinjaman ${deleteTarget.noPinjaman} berhasil dihapus.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setActionError(err.message || 'Gagal menghapus data pinjaman.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isAnggota ? 'Pinjaman Saya' : 'Daftar Data Pinjaman'}</h1>
          <p className="page-description">
            {isAnggota ? (
              <>
                Menampilkan daftar pinjaman milik akun <strong>{user?.namaLengkap}</strong>.
                Pengajuan baru otomatis berstatus <strong>Belum Lunas</strong>, dan hanya{' '}
                <strong>Petugas</strong> yang dapat mengedit atau mengonfirmasi{' '}
                <strong>Lunas</strong>.
              </>
            ) : (
              <>
                Data diambil melalui <strong>Axios</strong> dari{' '}
                <code className="mono">GET /api/pinjaman</code>. Pengajuan pinjaman dilakukan oleh{' '}
                <strong>Anggota</strong> (status otomatis <strong>Belum Lunas</strong>), sedangkan{' '}
                <strong>Petugas</strong> dapat mengonfirmasi <strong>Lunas</strong>, mengedit, dan
                menghapus data.
              </>
            )}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {!isPetugas && (
            <Link to="/pinjaman/tambah" className="btn btn-primary">
              <Plus size={17} aria-hidden="true" />
              <span>Tambah Pinjaman</span>
            </Link>
          )}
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

      {flashMessage && (
        <div className="alert-box success" role="status" aria-live="polite">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{flashMessage}</span>
        </div>
      )}

      {actionError && (
        <div className="alert-box danger" role="alert">
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {!isPetugas && (
        <div className="alert-box info" role="note">
          <Lock size={17} aria-hidden="true" />
          <span>
            {isAuthenticated
              ? 'Anda login sebagai Anggota — hanya pinjaman milik Anda sendiri yang ditampilkan. Anda tidak dapat mengedit atau menghapus data pinjaman.'
              : 'Anda belum login — masuk sebagai Anggota untuk mengajukan & melihat pinjaman sendiri, atau sebagai Petugas untuk konfirmasi/edit/hapus.'}
          </span>
        </div>
      )}

      <section className="card">
        <div className="filter-bar">
          <div className="field">
            <label className="field-label" htmlFor="search-pinjaman">
              Cari No. Pinjaman / Anggota / Jaminan
            </label>
            <div className="input-wrap">
              <Search size={16} className="input-icon" aria-hidden="true" />
              <input
                id="search-pinjaman"
                type="search"
                className="input has-icon"
                placeholder="Contoh: PNJ-001 atau Budi..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="filter-status">
              Filter Status (Query API)
            </label>
            <select
              id="filter-status"
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Semua Status</option>
              <option value="belum lunas">Belum Lunas</option>
              <option value="lunas">Lunas</option>
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="sort-jumlah">
              Urutkan Nominal (Query API)
            </label>
            <select
              id="sort-jumlah"
              className="select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            >
              <option value="">Urutan Default</option>
              <option value="jumlah">Jumlah Terkecil</option>
              <option value="-jumlah">Jumlah Terbesar</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleReset}
            disabled={!statusFilter && !sortOrder && !keyword}
          >
            Reset
          </button>
        </div>

        <div className="card-header" style={{ background: 'var(--bg-surface)' }}>
          <span className="card-subtitle">
            Menampilkan <strong>{filteredRows.length}</strong> transaksi • Total nominal:{' '}
            <strong>{formatRupiah(totalNominalFiltered)}</strong>
          </span>
        </div>

        {loading && <LoadingState message="Memuat daftar pinjaman dari /api/pinjaman..." />}

        {!loading && error && <ErrorState message={error} onRetry={() => loadData()} />}

        {!loading && !error && filteredRows.length === 0 && (
          <EmptyState
            title="Data Pinjaman Tidak Ditemukan"
            message={
              statusFilter || keyword
                ? 'Tidak ada data pinjaman yang cocok dengan filter atau pencarian saat ini.'
                : 'Belum ada transaksi pinjaman yang tersimpan pada basis data.'
            }
            action={
              (statusFilter || keyword || sortOrder) && (
                <button type="button" className="btn btn-secondary" onClick={handleReset}>
                  Tampilkan Semua Data
                </button>
              )
            }
          />
        )}

        {!loading && !error && filteredRows.length > 0 && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>No. Pinjaman</th>
                  <th>Nama Anggota</th>
                  <th className="text-right">Jumlah</th>
                  <th>Status</th>
                  <th>Jaminan (Embedded)</th>
                  <th>Petugas (Ref)</th>
                  <th>Tanggal</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((item) => {
                  const petugasObj =
                    typeof item.petugasId === 'object' && item.petugasId !== null
                      ? item.petugasId
                      : petugasMap.get(item.petugasId);

                  return (
                    <tr key={item._id}>
                      <td>
                        <span className="cell-primary mono">{item.noPinjaman}</span>
                      </td>
                      <td className="cell-primary">{item.namaAnggota}</td>
                      <td className="text-right cell-amount">
                        {formatRupiah(item.jumlah)}
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <div className="cell-primary">{item.jaminan?.jenis || '-'}</div>
                        <div className="cell-sub">{item.jaminan?.keterangan || '-'}</div>
                      </td>
                      <td>
                        {petugasObj ? (
                          isPetugas ? (
                            <Link
                              to={`/petugas/${petugasObj._id}`}
                              style={{ color: 'var(--brand-700)' }}
                            >
                              <div className="cell-primary" style={{ color: 'var(--brand-700)' }}>
                                {petugasObj.nama}
                              </div>
                              <div className="cell-sub mono">{petugasObj.kode}</div>
                            </Link>
                          ) : (
                            <>
                              <div className="cell-primary">{petugasObj.nama}</div>
                              <div className="cell-sub mono">{petugasObj.kode}</div>
                            </>
                          )
                        ) : (
                          <span className="cell-sub mono">-</span>
                        )}
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td className="text-right">
                        <div className="table-actions">
                          <Link
                            to={`/pinjaman/${item._id}`}
                            className="btn btn-ghost"
                            aria-label={`Lihat detail pinjaman ${item.noPinjaman}`}
                          >
                            <Eye size={16} aria-hidden="true" />
                            <span>Detail</span>
                          </Link>
                          {isPetugas &&
                            String(item.status || '').trim().toLowerCase() !== 'lunas' && (
                              <button
                                type="button"
                                className="btn btn-ghost"
                                style={{ color: 'var(--status-paid-fg)' }}
                                onClick={() => setConfirmTarget(item)}
                                aria-label={`Konfirmasi lunas pinjaman ${item.noPinjaman}`}
                              >
                                <CheckCircle2 size={15} aria-hidden="true" />
                                <span>Konfirmasi</span>
                              </button>
                            )}
                          {isPetugas && (
                            <Link
                              to={`/pinjaman/${item._id}/edit`}
                              className="btn btn-ghost"
                              aria-label={`Edit pinjaman ${item.noPinjaman}`}
                            >
                              <Pencil size={15} aria-hidden="true" />
                              <span>Edit</span>
                            </Link>
                          )}
                          {isPetugas && (
                            <button
                              type="button"
                              className="btn btn-ghost-danger"
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Hapus pinjaman ${item.noPinjaman}`}
                            >
                              <Trash2 size={15} aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Konfirmasi Status Lunas"
        description={
          confirmTarget
            ? `Konfirmasi bahwa pinjaman ${confirmTarget.noPinjaman} atas nama ${confirmTarget.namaAnggota} sudah Lunas?`
            : ''
        }
        confirmLabel="Ya, Konfirmasi Lunas"
        loadingLabel="Mengonfirmasi..."
        tone="primary"
        loading={confirming}
        onConfirm={handleConfirmLunas}
        onCancel={() => setConfirmTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Pinjaman"
        description={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus transaksi pinjaman ${deleteTarget.noPinjaman} atas nama ${deleteTarget.namaAnggota}? Tindakan ini permanen.`
            : ''
        }
        loadingLabel="Menghapus..."
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
