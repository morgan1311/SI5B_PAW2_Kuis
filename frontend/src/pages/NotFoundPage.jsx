import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="card">
      <div className="state-box" style={{ padding: '64px 24px' }}>
        <span className="state-icon empty" aria-hidden="true">
          <Compass size={26} />
        </span>
        <h1 className="page-title">404 — Halaman Tidak Ditemukan</h1>
        <p className="state-message">
          Alamat rute yang Anda akses tidak tersedia di aplikasi frontend ini.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={17} aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </section>
  );
}
