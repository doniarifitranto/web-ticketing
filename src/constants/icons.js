/**
 * Definisi terpusat untuk ikon kategori pin dan status.
 * Setiap kategori dan status wajib memiliki ikon berbentuk berbeda dan label teks
 * agar tidak bergantung pada warna saja (lihat AGENTS.md).
 */
import {
  Bath,
  DoorOpen,
  HeartPulse,
  HelpCircle,
  Mic,
  Store,
  Utensils,
  Armchair,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';

export const PIN_CATEGORY_META = {
  panggung: { label: 'Panggung', icon: Mic },
  toilet: { label: 'Toilet', icon: Bath },
  pintu: { label: 'Pintu Masuk/Keluar', icon: DoorOpen },
  booth: { label: 'Booth', icon: Store },
  makan: { label: 'Area Makan', icon: Utensils },
  medis: { label: 'Pos Medis', icon: HeartPulse },
  bantuan: { label: 'Pos Bantuan', icon: HelpCircle },
  istirahat: { label: 'Area Istirahat', icon: Armchair },
};

export const STATUS_META = {
  menunggu: { label: 'Menunggu', icon: Clock },
  selesai: { label: 'Selesai', icon: CheckCircle2 },
  peringatan: { label: 'Perhatian', icon: AlertTriangle },
  batal: { label: 'Gagal', icon: XCircle },
};
