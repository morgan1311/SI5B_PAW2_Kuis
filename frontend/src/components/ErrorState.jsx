import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Gagal Memuat Data',
  message = 'Terjadi gangguan saat menghubungi RESTful API.',
  hint = 'Pastikan backend Express berjalan di http://localhost:5000 dan layanan MongoDB aktif.',
  onRetry,
}) {
  return (
    <div className="state-box" role="alert">
      <span className="state-icon error" aria-hidden="true">
        <AlertTriangle size={24} />
      </span>
      <p className="state-title">{title}</p>
      <p className="state-message">{message}</p>
      {hint && <p className="state-hint">{hint}</p>}
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      )}
    </div>
  );
}
