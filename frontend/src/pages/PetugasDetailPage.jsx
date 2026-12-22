import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { isRequestCanceled, petugasApi, pinjamanApi } from '@/services/api';
import { formatDate, formatRupiah } from '@/utils/format';
import StatusBadge from '@/components/StatusBadge';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import EmptyState from '@/components/EmptyState';

export default function PetugasDetailPage() {
  const { id } = useParams();
  const [petugas, setPetugas] = useState(null);
  const [pinjamanList, setPinjamanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDetail = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const [petugasData, pinjamanData] = await Promise.all([
          petugasApi.getById(id, signal),
          pinjamanApi.getAll({}, signal),
        ]);
        if (signal?.aborted) return;
        setPetugas(petugasData);
        setPinjamanList(Array.isArray(pinjamanData) ? pinjamanData : []);
      } catch (err) {
        if (signal?.aborted || isRequestCanceled(err)) return;
        setError(err.message || 'Gagal memuat detail petugas.');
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

  const handledPinjaman = useMemo(() => {
    return pinjamanList.filter((item) => {
      const refId =
        typeof item.petugasId === 'object' && item.petugasId
          ? item.petugasId._id
          : item.petugasId;
      return refId === id;
    });
  }, [pinjamanList, id]);

  const totalHandledNominal = useMemo(() => {
    return handledPinjaman.reduce((sum, item) => sum + (Number(item.jumlah) || 0), 0);
  }, [handledPinjaman]);

  return (
    <>
      <div>
        <Link to="/petugas" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Kembali ke Daftar Petugas</span>
        </Link>
      </div>

      {loading && (
        <section className="card">
          <LoadingState message="Memuat profil petugas dan daftar pinjaman terkait..." />
        </section>
      )}

      {!loading && error && (
        <section className="card">
          <ErrorState
            title="Detail Petugas Tidak Dapat Dimuat"
            message={error}
            onRetry={() => loadDetail()}
          />
        </section>
      )}

      {!loading && !error && petugas && (
        <>
          <div className="page-header">
            <div>
              <span className="code-chip mono" style={{ marginBottom: '10px' }}>
                {petugas.kode}
              </span>
              <h1 className="page-title">{petugas.nama}</h1>
              <p className="page-description">
                Endpoint detail: <code className="mono">GET /api/petugas/{petugas._id}</code>
              </p>
            </div>
            <div className="npm-pill" style={{ background: 'var(--bg-surface)' }}>
              <span>{handledPinjaman.length} transaksi</span>
              <span className="npm-pill-meta">• {formatRupiah(totalHandledNominal)}</span>
            </div>
          </div>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Transaksi Pinjaman yang Ditangani</h2>
                <p className="card-subtitle">
                  Relasi 1:N dari dokumen pinjaman dengan <code className="mono">petugasId</code>{' '}
                  yang sesuai
                </p>
              </div>
            </div>

            {handledPinjaman.length === 0 ? (
              <EmptyState
                title="Belum Ada Pinjaman Terkait"
                message="Petugas ini belum menangani transaksi pinjaman apa pun."
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>No. Pinjaman</th>
                      <th>Nama Anggota</th>
                      <th className="text-right">Jumlah</th>
                      <th>Status</th>
                      <th>Jaminan</th>
                      <th>Tanggal</th>
                      <th className="text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {handledPinjaman.map((item) => (
                      <tr key={item._id}>
                        <td className="cell-primary mono">{item.noPinjaman}</td>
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
                        <td>{formatDate(item.createdAt)}</td>
                        <td className="text-right">
                          <Link
                            to={`/pinjaman/${item._id}`}
                            className="btn btn-ghost"
                            aria-label={`Lihat detail pinjaman ${item.noPinjaman}`}
                          >
                            <Eye size={16} aria-hidden="true" />
                            <span>Detail</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
