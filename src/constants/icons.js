/**
 * Definisi terpusat untuk ikon, bentuk, dan warna kategori pin serta status.
 * Warna tidak pernah menjadi satu-satunya pembeda (lihat AGENTS.md & docs/design.md).
 */
import {
  Bath,
  DoorOpen,
  HeartPulse,
  Info,
  Mic,
  Store,
  Send,
  Hand,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
} from 'lucide-react';

/**
 * 6 kategori pin peta sesuai docs/design.md (palet Okabe-Ito + bentuk unik).
 * Nilai enum pada data-model.md yang berjumlah 8 dipetakan ke meta yang sesuai.
 */
export const PIN_CATEGORY_META = {
  toilet: {
    label: 'Toilet',
    icon: Bath,
    shape: 'persegi',
    color: 'var(--color-cat-toilet)',
    iconColor: '#ffffff',
  },
  booth: {
    label: 'Booth',
    icon: Store,
    shape: 'lingkaran',
    color: 'var(--color-cat-booth)',
    iconColor: '#17222b',
  },
  panggung: {
    label: 'Panggung',
    icon: Mic,
    shape: 'segitiga',
    color: 'var(--color-cat-panggung)',
    iconColor: '#17222b',
  },
  pintu_masuk: {
    label: 'Pintu',
    icon: DoorOpen,
    shape: 'belah_ketupat',
    color: 'var(--color-cat-pintu)',
    iconColor: '#17222b',
  },
  pertolongan_pertama: {
    label: 'Medis',
    icon: HeartPulse,
    shape: 'heksagon',
    color: 'var(--color-cat-medis)',
    iconColor: '#ffffff',
  },
  lainnya: {
    label: 'Info',
    icon: Info,
    shape: 'pentagon',
    color: 'var(--color-cat-info)',
    iconColor: '#17222b',
  },
  // Alias untuk kategori tambahan pada data-model awal agar tetap kompatibel
  makanan_minuman: {
    label: 'Booth Makanan',
    icon: Store,
    shape: 'lingkaran',
    color: 'var(--color-cat-booth)',
    iconColor: '#17222b',
  },
  ibadah: {
    label: 'Info / Ibadah',
    icon: Info,
    shape: 'pentagon',
    color: 'var(--color-cat-info)',
    iconColor: '#17222b',
  },
};

export const HELP_STATUS_META = {
  terkirim: {
    label: 'Terkirim',
    icon: Send,
    borderStyle: 'dashed',
  },
  diterima: {
    label: 'Diterima',
    icon: Hand,
    borderStyle: 'solid',
  },
  selesai: {
    label: 'Selesai',
    icon: CheckCircle2,
    borderStyle: 'filled',
  },
};

export const STATUS_META = {
  menunggu: { label: 'Menunggu', icon: Clock, borderStyle: 'dashed' },
  dibayar: { label: 'Dibayar', icon: CheckCircle2, borderStyle: 'filled' },
  selesai: { label: 'Selesai', icon: CheckCircle2, borderStyle: 'filled' },
  peringatan: { label: 'Perhatian', icon: AlertTriangle, borderStyle: 'solid' },
  gagal: { label: 'Gagal', icon: XCircle, borderStyle: 'solid' },
  kedaluwarsa: { label: 'Kedaluwarsa', icon: XCircle, borderStyle: 'dashed' },
};
