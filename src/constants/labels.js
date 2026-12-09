import { CheckCircle2, Clock, Accessibility, Captions, HandHelping, Map } from 'lucide-react';

export const ACCESSIBILITY_TAG_OPTIONS = [
  {
    value: 'juru_bahasa_isyarat',
    label: 'Juru Bahasa Isyarat',
    icon: HandHelping,
  },
  {
    value: 'teks_langsung',
    label: 'Teks Langsung',
    icon: Captions,
  },
  {
    value: 'denah_aksesibel',
    label: 'Denah Aksesibel',
    icon: Map,
  },
  {
    value: 'pendamping_tersedia',
    label: 'Pendamping Tersedia',
    icon: Accessibility,
  },
];

export const EVENT_STATUS_META = {
  draf: {
    label: 'Draf',
    icon: Clock,
    borderStyle: 'dashed',
  },
  terbit: {
    label: 'Terbit',
    icon: CheckCircle2,
    borderStyle: 'filled',
  },
};

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatDateTimeId(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
