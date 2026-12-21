import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Memuat data dari server API...' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <span className="state-icon loading" aria-hidden="true">
        <Loader2 size={24} className="spin" />
      </span>
      <p className="state-title">Sedang Memuat Data</p>
      <p className="state-message">{message}</p>
    </div>
  );
}
