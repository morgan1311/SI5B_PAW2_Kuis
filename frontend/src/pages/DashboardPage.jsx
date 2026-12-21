import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  FilePlus2,
  FileSpreadsheet,
  Landmark,
  RefreshCw,
  Settings2,
  Users,
} from 'lucide-react';
import { env } from '@/config/env';
import { petugasApi, pinjamanApi } from '@/services/api';
import { formatDate, formatRupiah } from '@/utils/format';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import EmptyState from '@/components/EmptyState';

export default function DashboardPage() {
  const [pinjamanList, setPinjamanList] = useState([]);
  const [petugasList, setPetugasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOverview = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const [pinjamanData, petugasData] = await Promise.all([
        pinjamanApi.getAll({}, signal),
        petugasApi.getAll(signal),
      ]);
      setPinjamanList(Array.isArray(pinjamanData) ? pinjamanData : []);
      setPetugasList(Array.isArray(petugasData) ? petugasData : []);
    } catch (err) {
      if (err.name === 'CanceledError' || err.name === 'AbortError') return;
      setError(err.message || 'Gagal mengambil data ringkasan dari API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchOverview(controller.signal);
    return () => controller.abort();
  }, [fetchOverview]);

  const stats = useMemo(() => {
    const totalPinjaman = pinjamanList.length;
    const totalNominal = pinjamanList.reduce(
      (sum, item) => sum + (Number(item.jumlah) || 0),
      0
    );
    const byStatus = pinjamanList.reduce(
      (acc, item) => {
        const key = String(item.status || '').trim().toLowerCase();
        if (key === 'disetujui') acc.disetujui += 1;
        else if (key === 'lunas') acc.lunas += 1;
        else if (key === 'diajukan') acc.diajukan += 1;
        return acc;
      },
      { diajukan: 0, disetujui: 0, lunas: 0 }
    );

    return {
      totalPinjaman,
      totalNominal,
      totalPetugas: petugasList.length,
      byStatus,
    };
  }, [pinjamanList, petugasList]);

  const petugasMap = useMemo(() => {
    const map = new Map();
    petugasList.forEach((p) => {
      map.set(p._id, p);
    });
    return map;
  }, [petugasList]);

  const recentPinjaman = useMemo(() => {
    return [...pinjamanList]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);
  }, [pinjamanList]);

  const getPercentage = (count) => {
    if (stats.totalPinjaman === 0) return 0;
    return Math.round((count / stats.totalPinjaman) * 100);
  };

  return (
    <>
      <section className="hero-banner">
        <div>
          <span className="hero-eyebrow">Kuis 2–3 &amp; Tugas 4 • Vite, Form &amp; Axios JWT</span>
          <h1>Dashboard {env.appName}</h1>
          <p>
            Antarmuka React + Vite untuk menampilkan data transaksi pinjaman dan petugas
            dari RESTful API Tugas 3/UTS secara langsung melalui konfigurasi environment
            dan dev proxy.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/pinjaman/tambah" className="btn btn-light">
            <FilePlus2 size={17} aria-hidden="true" />
            <span>Tambah Pinjaman</span>
          </Link>
          <Link to="/pinjaman" className="btn btn-outline-light">
            <Landmark size={17} aria-hidden="true" />
            <span>Lihat Data</span>
          </Link>
          <button
            type="button"
            className="btn btn-outline-light"
            onClick={() => fetchOverview()}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      </section>

      {loading && (
        <section className="card">
          <LoadingState message="Mengambil data pinjaman dan petugas dari endpoint /api..." />
        </section>
      )}

      {!loading && error && (
        <section className="card">
          <ErrorState
            message={error}
            onRetry={() => fetchOverview()}
          />
        </section>
      )}

      {!loading && !error && (
        <>
          <section className="stats-grid" aria-label="Ringkasan statistik koperasi">
            <StatCard
              label="Total Transaksi Pinjaman"
              value={stats.totalPinjaman}
              helper={`${stats.byStatus.diajukan} diajukan menunggu proses`}
              icon={FileSpreadsheet}
              tone="brand"
            />
            <StatCard
              label="Total Nominal Pinjaman"
              value={formatRupiah(stats.totalNominal)}
              helper="Akumulasi seluruh nilai pinjaman"
              icon={Banknote}
              tone="blue"
            />
            <StatCard
              label="Disetujui &amp; Lunas"
              value={stats.byStatus.disetujui + stats.byStatus.lunas}
              helper={`${stats.byStatus.disetujui} disetujui • ${stats.byStatus.lunas} lunas`}
              icon={CheckCircle2}
              tone="green"
            />
            <StatCard
              label="Jumlah Petugas Aktif"
              value={stats.totalPetugas}
              helper="Data referensi dari /api/petugas"
              icon={Users}
              tone="amber"
            />
          </section>

          <section className="two-col-grid">
            <article className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Pinjaman Terbaru</h2>
                  <p className="card-subtitle">
                    Menampilkan maksimal 5 data transaksi terbaru dari API
                  </p>
                </div>
                <Link to="/pinjaman" className="btn btn-ghost">
                  <span>Lihat Semua</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>

              {recentPinjaman.length === 0 ? (
                <EmptyState
                  title="Belum Ada Transaksi Pinjaman"
                  message="Endpoint /api/pinjaman mengembalikan daftar kosong. Tambahkan data melalui API untuk melihatnya di sini."
                />
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>No. Pinjaman</th>
                        <th>Anggota</th>
                        <th className="text-right">Jumlah</th>
                        <th>Status</th>
                        <th>Petugas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentPinjaman.map((item) => {
                        const petugasObj =
                          typeof item.petugasId === 'object' && item.petugasId !== null
                            ? item.petugasId
                            : petugasMap.get(item.petugasId);
                        return (
                          <tr key={item._id}>
                            <td>
                              <Link
                                to={`/pinjaman/${item._id}`}
                                className="cell-primary mono"
                                style={{ color: 'var(--brand-700)' }}
                              >
                                {item.noPinjaman}
                              </Link>
                              <div className="cell-sub">{formatDate(item.createdAt)}</div>
                            </td>
                            <td>
                              <div className="cell-primary">{item.namaAnggota}</div>
                              <div className="cell-sub">
                                Jaminan: {item.jaminan?.jenis || '-'}
                              </div>
                            </td>
                            <td className="text-right cell-amount">
                              {formatRupiah(item.jumlah)}
                            </td>
                            <td>
                              <StatusBadge status={item.status} />
                            </td>
                            <td>
                              {petugasObj ? (
                                <>
                                  <div className="cell-primary">{petugasObj.nama}</div>
                                  <div className="cell-sub mono">{petugasObj.kode}</div>
                                </>
                              ) : (
                                <span className="cell-sub">-</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </article>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <article className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Distribusi Status</h2>
                    <p className="card-subtitle">Proporsi pinjaman berdasarkan status</p>
                  </div>
                </div>
                <div className="card-body">
                  <div className="status-summary-list">
                    <div className="status-bar-row">
                      <div className="status-bar-meta">
                        <span>Disetujui</span>
                        <strong>
                          {stats.byStatus.disetujui} ({getPercentage(stats.byStatus.disetujui)}%)
                        </strong>
                      </div>
                      <div className="status-bar-track">
                        <div
                          className="status-bar-fill approved"
                          style={{ width: `${getPercentage(stats.byStatus.disetujui)}%` }}
                        />
                      </div>
                    </div>

                    <div className="status-bar-row">
                      <div className="status-bar-meta">
                        <span>Lunas</span>
                        <strong>
                          {stats.byStatus.lunas} ({getPercentage(stats.byStatus.lunas)}%)
                        </strong>
                      </div>
                      <div className="status-bar-track">
                        <div
                          className="status-bar-fill paid"
                          style={{ width: `${getPercentage(stats.byStatus.lunas)}%` }}
                        />
                      </div>
                    </div>

                    <div className="status-bar-row">
                      <div className="status-bar-meta">
                        <span>Diajukan</span>
                        <strong>
                          {stats.byStatus.diajukan} ({getPercentage(stats.byStatus.diajukan)}%)
                        </strong>
                      </div>
                      <div className="status-bar-track">
                        <div
                          className="status-bar-fill pending"
                          style={{ width: `${getPercentage(stats.byStatus.diajukan)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="card">
                <div className="card-header">
                  <div>
                    <h2 className="card-title">Konfigurasi Build &amp; API</h2>
                    <p className="card-subtitle">Dibaca dari variabel environment Vite</p>
                  </div>
                  <Settings2 size={18} color="var(--brand-700)" aria-hidden="true" />
                </div>
                <div className="card-body">
                  <div className="config-list">
                    <div className="config-row">
                      <span className="config-key">VITE_API_BASE_URL</span>
                      <span className="config-val mono">{env.apiBaseUrl}</span>
                    </div>
                    <div className="config-row">
                      <span className="config-key">Vite Mode</span>
                      <span className="config-val mono">{env.mode}</span>
                    </div>
                    <div className="config-row">
                      <span className="config-key">NPM Mahasiswa</span>
                      <span className="config-val mono">{env.studentNim}</span>
                    </div>
                    <div className="config-row">
                      <span className="config-key">Endpoint Aktif</span>
                      <span className="config-val mono">/pinjaman, /petugas</span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>
        </>
      )}
    </>
  );
}
