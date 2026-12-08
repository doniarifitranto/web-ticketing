# AGENTS.md: Event Ticketing Ramah Difabel

Aplikasi web (PWA) tiket event yang nyaman untuk semua pengunjung, dirancang khusus untuk teman **tuli, tunawicara, dan buta warna**. Proyek tugas kuliah/portofolio. Demo Day: 14 Januari 2027.

## Cara memakai dokumen

Jangan memuat semua dokumen sekaligus. Baca sesuai tugas:

| Dokumen | Kapan dibaca |
|---|---|
| `docs/prd.md` | Pertama kali dan saat ragu soal lingkup (apa dan mengapa) |
| `docs/tasks.md` | Untuk tahu tugas berikutnya dan urutannya |
| `docs/spec/Fxx-*.md` | Spec fitur yang sedang dikerjakan (satu fitur per tugas) |
| `docs/data-model.md` | Sebelum menyentuh database, akses data, atau Edge Function |
| `docs/tech-stack.md` | Sebelum menambah dependensi atau mengatur struktur proyek |
| `docs/screens.md` | Saat membuat atau mengubah layar |
| `docs/decisions.md` | Keputusan final dan pertanyaan terbuka. Jangan melawan keputusan di sini |

## Aturan kerja

1. Kerjakan **hanya** tugas yang diminta. Jangan membangun apa pun yang ada di tabel "Tidak termasuk MVP" di `docs/prd.md` bagian 6.
2. Jika spec ambigu, bertentangan dengan dokumen lain, atau ada pertanyaan terbuka yang menghalangi: **berhenti dan tanya**. Jangan menebak. Catat jawabannya di `docs/decisions.md`.
3. Satu tugas dianggap **selesai** hanya jika semua butir "Selesai jika" di spec terpenuhi dan ada bukti (tes otomatis atau langkah uji manual yang ditulis). Baru setelah itu centang tugasnya di `docs/tasks.md`.
4. Perubahan kecil dan bertahap. Satu commit per perubahan logis.
5. Kalau kamu menyimpang dari dokumen karena alasan kuat, perbarui dokumennya, jangan hanya kodenya.

## Aturan wajib (tidak boleh dilanggar)

### Aksesibilitas
- **Warna tidak pernah menjadi satu-satunya pembeda.** Setiap kategori dan status wajib punya ikon berbentuk berbeda **dan** label teks.
- Tidak ada informasi yang hanya berupa suara. Video wajib bersubtitle.
- Kontras teks minimal 4,5:1 (WCAG AA). Target sentuh minimal 44x44 px.
- Teks bisa diperbesar sampai 200% tanpa merusak tata letak. Navigasi bisa dengan keyboard. Hormati `prefers-reduced-motion`.
- Pesan error berupa teks yang jelas dan tidak mengandalkan warna merah.
- Fungsi inti (peta, kartu bicara, tombol bantuan) bisa dipakai **tanpa login**. Peta/denah, kartu bicara, QR tiket, dan app shell harus berfungsi **offline**.
- UI memakai Bahasa Indonesia yang sederhana.
- Setiap komponen visual baru diperiksa dengan Chrome DevTools, tab Rendering, "Emulate vision deficiencies" (termasuk achromatopsia).

### Keamanan dan privasi
- `MIDTRANS_SERVER_KEY` hanya ada sebagai secret di Supabase Edge Function. Jangan pernah di frontend atau di repo. Jangan commit file `.env`.
- Row Level Security aktif di **semua** tabel. Peran diperiksa di sisi server, bukan hanya di UI.
- Portal EO tidak boleh terbuka untuk pengunjung (penjaga rute **dan** aturan akses data).
- `VAPID_PRIVATE_KEY` hanya sebagai secret Edge Function. Izin notifikasi browser hanya diminta setelah pengunjung menekan tombol berlangganan.
- Notifikasi pembayaran Midtrans wajib diverifikasi (signature) sebelum status pesanan diubah.
- Token QR harus acak dan tidak bisa ditebak. Jangan pakai id tiket sebagai isi QR.
- Kumpulkan data hanya yang tercantum di `docs/data-model.md` bagian Privasi.

## Bahasa dan penamaan
- Teks UI, dokumen, dan komentar: Bahasa Indonesia.
- Nama tabel, kolom, variabel, fungsi, dan file kode: Bahasa Inggris (`snake_case` untuk database).
- Nilai enum yang tampil ke pengguna memakai istilah Indonesia seperti di `docs/data-model.md`.

## Glosarium

| Istilah | Arti |
|---|---|
| Pengunjung | Pengguna umum. Login hanya diminta saat checkout atau membuka Tiket Saya |
| EO | Penyelenggara event. Memakai akun khusus berperan `eo` yang dibuat manual oleh tim; tidak ada pendaftaran EO di aplikasi |
| Denah | Gambar peta venue yang diunggah EO |
| Pin | Penanda tempat di denah (nama, kategori, deskripsi) |
| Kartu Bicara | Kartu teks layar penuh untuk berkomunikasi tanpa suara |
| Permintaan Bantuan | Pesan dari pengunjung ke EO lewat tombol bantuan, berisi kategori dan lokasi |
| Pusat Bantuan | Halaman EO untuk melihat dan memproses Permintaan Bantuan |
| Alur A sampai F | Skenario utama di `docs/prd.md` bagian 8 |
| Must / Should / Could | Prioritas: Must membentuk MVP, Should dikerjakan jika waktu cukup, Could ditunda |

## Perintah proyek
- Jalankan dev server: `npm run dev`
- Build produksi (termasuk service worker PWA): `npm run build`
- Pratinjau build produksi: `npm run preview`
- Lint kode: `npm run lint`
- Tes: belum ada (akan ditambahkan seiring implementasi fitur)
- Isi data contoh (seed): jalankan `supabase/seed.sql` di SQL Editor Supabase (akan diisi pada tugas T02)
