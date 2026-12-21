import { CheckCircle2, Clock, BadgeCheck, XCircle, HelpCircle } from 'lucide-react';
import { getStatusMeta } from '@/utils/format';

const ICONS = {
  approved: CheckCircle2,
  paid: BadgeCheck,
  pending: Clock,
  rejected: XCircle,
  neutral: HelpCircle,
};

export default function StatusBadge({ status }) {
  const { label, variant } = getStatusMeta(status);
  const Icon = ICONS[variant] || HelpCircle;

  return (
    <span className={`badge badge-${variant}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
