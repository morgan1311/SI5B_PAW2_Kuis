const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatRupiah(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 'Rp 0';
  return rupiahFormatter.format(numeric);
}

export function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return dateFormatter.format(date);
}

export function formatDateTime(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return `${dateTimeFormatter.format(date)} WIB`;
}

export function getStatusMeta(status) {
  const normalized = String(status || '').trim().toLowerCase();

  if (normalized === 'lunas') {
    return {
      label: 'Lunas',
      variant: 'paid',
    };
  }

  return {
    label: 'Belum Lunas',
    variant: 'pending',
  };
}

export function truncateId(id) {
  if (!id) return '-';
  const str = String(id);
  if (str.length <= 10) return str;
  return `${str.slice(0, 6)}…${str.slice(-4)}`;
}
