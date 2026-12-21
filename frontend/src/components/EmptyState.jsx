import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'Belum Ada Data',
  message = 'Data belum tersedia untuk ditampilkan saat ini.',
  action,
}) {
  return (
    <div className="state-box">
      <span className="state-icon empty" aria-hidden="true">
        <Inbox size={24} />
      </span>
      <p className="state-title">{title}</p>
      <p className="state-message">{message}</p>
      {action}
    </div>
  );
}
