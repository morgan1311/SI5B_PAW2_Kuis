import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Trash2, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Konfirmasi Hapus Data',
  description = 'Data yang sudah dihapus tidak dapat dikembalikan.',
  confirmLabel = 'Ya, Hapus Data',
  loadingLabel = 'Memproses...',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const isPrimary = tone === 'primary';
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel?.();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              className={`state-icon ${isPrimary ? 'brand' : 'error'}`}
              style={{ width: '40px', height: '40px' }}
              aria-hidden="true"
            >
              {isPrimary ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
            </span>
            <h2 id="confirm-dialog-title" className="card-title">
              {title}
            </h2>
          </div>
          <button
            type="button"
            className="trailing-icon-btn"
            style={{ position: 'static' }}
            onClick={onCancel}
            disabled={loading}
            aria-label="Tutup dialog"
          >
            <X size={18} />
          </button>
        </div>

        <p className="modal-body">{description}</p>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Batal
          </button>
          <button
            type="button"
            className={`btn ${isPrimary ? 'btn-primary' : 'btn-danger'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {isPrimary ? (
              <CheckCircle2 size={16} aria-hidden="true" />
            ) : (
              <Trash2 size={16} aria-hidden="true" />
            )}
            <span>{loading ? loadingLabel : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
