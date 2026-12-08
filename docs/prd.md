# PRD: Event Ticketing Ramah Difabel

> **Status:** v1.1, draf. Menunggu validasi wawancara (sampai 14 Des 2026).
> **Diperbarui:** 8 Des 2026 · **Demo Day:** 14 Jan 2027
> Dokumen ini ringkas (apa dan mengapa). Detail ada di `docs/spec/`, `docs/data-model.md`, `docs/tech-stack.md`, `docs/screens.md`, dan `docs/decisions.md`.

## 1. Ringkasan

Event Ticketing Ramah Difabel adalah aplikasi web (PWA) tiket event yang nyaman untuk semua pengunjung dan dirancang khusus untuk teman **tuli, tunawicara, dan buta warna**. Pembeda utamanya adalah **peta interaktif buatan penyelenggara**.

Tiga nilai utama MVP:

1. **Peta interaktif tanpa login:** menemukan tempat lewat ikon, bentuk, dan label teks, tidak bergantung pada warna.
2. **Tombol bantuan:** meminta bantuan tanpa bicara, lengkap dengan lokasi dan status yang bisa dipantau.
3. **Kartu bicara:** kartu teks layar penuh untuk berkomunikasi tanpa suara, tetap bisa dipakai offline.

MVP berupa **satu alur end-to-end**: buka peta, pesan tiket, dapat QR, check-in.

## 2. Masalah

Pengunjung difabel kesulitan (1) menemukan lokasi di dalam event (toilet, booth, panggung, dan lain-lain), (2) berkomunikasi saat membutuhkan sesuatu, dan (3) mengikuti jadwal dan pengumuman.

Penyebabnya: informasi di event sering disampaikan lewat **suara** (pengeras suara) atau **tanda berwarna**, yang tidak bisa diakses pengguna tuli dan buta warna.

## 3. Kondisi saat ini

<!-- TODO(manusia): isi bagian ini. Agent: abaikan bagian ini. -->
_Belum diisi._ Isi 3-5 baris: (a) ringkasan wawancara panitia tentang cara denah dan pengumuman disampaikan sekarang; (b) 2-3 platform tiket yang ada dan apa yang mereka tawarkan soal aksesibilitas; (c) alasan peluang ini layak dikejar.

## 4. Pengguna dan kebutuhan

**Pengunjung event** (termasuk pengunjung difabel). Kelompok fokus: tuli, tunawicara, buta warna parsial atau total.
Kebutuhan: denah event, info event dan jadwal, pemesanan tiket, cara berkomunikasi tanpa suara.

**Penyelenggara (EO).**
Kebutuhan: membuat event, menyusun peta, mengelola booth, menerima permintaan bantuan, mengumumkan perubahan, memeriksa tiket di pintu masuk.

## 5. Tujuan

Tujuan produk: akses yang mudah dan setara bagi pengunjung difabel untuk menemukan tempat, berkomunikasi, dan mengetahui jadwal tanpa bergantung pada suara atau warna, tanpa memisahkan mereka dari pengalaman pengunjung umum.

| # | Tujuan terukur |
|---|---|
| G1 | Pengunjung tanpa akun menemukan satu tempat (mis. toilet) dalam **3 langkah atau kurang** dari halaman Detail Event: (1) buka tab Peta, (2) pilih kategori atau ketik nama, (3) pilih tempat. |
| G2 | Minimal **3 pengguna uji** (difabel atau yang mewakili) menyelesaikan tiga tugas utama tanpa bantuan: menemukan tempat, memesan tiket sampai QR, meminta bantuan. |
| G3 | Semua kategori pin dan status tetap **terbedakan di simulator buta warna**, termasuk mode hitam-putih. |

Pemeriksaan fungsi lain (pembayaran sandbox, bantuan, kartu bicara offline) ada di kriteria rilis (bagian 14).

## 6. Lingkup

### 6.1 Termasuk dalam MVP
- **Must:** F01 sampai F09 (bagian 7).
- **Should:** F10 dan F11, dikerjakan jika waktu cukup.

### 6.2 Tidak termasuk MVP (jangan diimplementasikan)

| Item | Alasan |
|---|---|
| Chat langsung dengan panitia | Butuh realtime dan panitia siaga; diganti permintaan bantuan dengan status. |
| Text-to-speech pada kartu bicara | Nilai tambah, tidak dibutuhkan untuk alur inti. |
| Teks langsung (live caption) | Sama seperti di atas. |
| Editor peta bebas (poligon, gambar manual) | Terlalu berat; unggah denah dan pin sudah cukup. |
| Dasbor EO lengkap dan analitik (grafik, laporan) | Tidak perlu untuk Demo Day. Dasbor sederhana berisi angka saja ada di F04. |
| Pembayaran sungguhan dan refund | MVP memakai Midtrans sandbox. |
| Tiket gratis | Semua tiket MVP berharga lebih dari 0. |
| Pembatalan event atau tiket, hapus akun, event berulang, arsip otomatis | Siklus hidup lanjutan; ditunda setelah MVP. |
| Pendaftaran atau verifikasi EO | Akun EO bersifat khusus dan dibuat manual oleh tim (D09). |
| Profil pengguna lengkap dan multi-bahasa | Tidak perlu untuk Demo Day. |

## 7. Kebutuhan fungsional

Setiap fitur punya spec sendiri dengan perilaku dan kriteria "Selesai jika".

| ID | Fitur | Prioritas | Pengguna | Spec |
|---|---|---|---|---|
| F01 | Peta interaktif (tampilan) | Must | Pengunjung | `spec/F01-peta-interaktif.md` |
| F02 | Beranda, detail event, dan jadwal | Must | Pengunjung | `spec/F02-detail-event-jadwal.md` |
| F03 | Daftar/login pengunjung dan login EO (akun khusus) | Must | Pengunjung, EO | `spec/F03-login-daftar.md` |
| F04 | CRUD event, sesi, booth, tipe tiket; dasbor sederhana | Must | EO | `spec/F04-crud-event.md` |
| F05 | Editor peta EO | Must | EO | `spec/F05-editor-peta.md` |
| F06 | Pemesanan tiket (Midtrans sandbox) | Must | Pengunjung | `spec/F06-pemesanan-tiket.md` |
| F07 | Tombol bantuan dan Pusat Bantuan | Must | Pengunjung, EO | `spec/F07-tombol-bantuan.md` |
| F08 | Kartu bicara | Must | Pengunjung | `spec/F08-kartu-bicara.md` |
| F09 | Tiket Saya dan check-in | Must | Pengunjung, EO | `spec/F09-tiket-saya-checkin.md` |
| F10 | Siaran pengumuman dan push notification | Should | EO, Pengunjung | `spec/F10-pengumuman.md` |
| F11 | Pengaturan tampilan | Should | Pengunjung | `spec/F11-pengaturan-tampilan.md` |

Catatan: F09 naik dari Should ke Must karena alur B, alur F, dan demo bergantung padanya (D03).

## 8. Alur pengguna

| Kode | Alur | Langkah |
|---|---|---|
| A | Menemukan tempat (tanpa login) | Beranda, Detail Event, tab Peta, pilih pin atau item daftar, panel detail tempat |
| B | Memesan tiket | Detail Event, Pilih Tiket, Masuk/Daftar (jika belum login), Checkout, bayar, Status Pembayaran, Tiket Saya dengan QR |
| C | Meminta bantuan (tanpa login) | Tombol Bantuan, pilih kategori, konfirmasi lokasi, kirim, lihat status (terkirim, diterima, selesai). Jika offline, tawarkan Kartu Bicara |
| D | Berkomunikasi dengan kartu bicara (tanpa login, offline) | Menu bantuan, Kartu Bicara, pilih atau buat kartu, tampil layar penuh |
| E | EO menyiapkan event | Masuk EO (akun khusus), Buat Event, Editor Peta, Kelola Booth, Terbitkan, event muncul di portal pengunjung |
| F | EO di hari-H | Pusat Bantuan (lihat lokasi, ubah status) dan Check-in (pindai QR, lihat hasil validasi) |

## 9. Prinsip desain dan aksesibilitas

1. Satu tampilan untuk semua pengunjung; fitur aksesibilitas ada di desain dasar, bukan versi terpisah.
2. Warna tidak pernah menjadi satu-satunya pembeda; selalu ada ikon dan teks.
3. Tidak ada informasi yang hanya berupa suara.
4. Fungsi penting (peta, kartu bicara, bantuan) bisa dipakai tanpa login dan sebisa mungkin tanpa internet.
5. Satu alur end-to-end yang matang lebih berharga daripada banyak fitur setengah jadi.
6. Putuskan berdasarkan temuan pengguna, bukan asumsi tim; catat keputusan di `docs/decisions.md`.

**Kebutuhan dasar (selalu aktif, bukan bagian F11):** kontras WCAG AA (4,5:1); target sentuh minimal 44x44 px; status dan kategori selalu disertai ikon berbentuk berbeda dan teks; semua pengumuman tampil sebagai teks dan video bersubtitle; teks bisa diperbesar sampai 200%; navigasi keyboard; hormati pengaturan kurangi animasi sistem; Bahasa Indonesia sederhana; pesan error jelas tanpa mengandalkan warna merah.

## 10. Kebutuhan nonfungsional dan keamanan

- **Offline:** kartu bicara, QR tiket, denah dan data pin yang pernah dibuka, serta app shell berfungsi tanpa internet.
- **Kompatibilitas:** Chrome dan Safari versi terbaru di Android dan iOS; layout responsif.
- **Performa:** tidak ada target performa formal di MVP. Waktu muat dicatat manual saat uji (D07).
- **Lingkungan:** berjalan di localhost. Uji di ponsel dan pemindaian kamera memakai tunnel HTTPS sementara bila perlu.
- **Keamanan dan privasi:** data yang dikumpulkan hanya akun (nama, email; kata sandi dikelola Supabase Auth), pesanan, dan lokasi pada permintaan bantuan. Permintaan bantuan tanpa login dibatasi frekuensinya per perangkat dan EO dapat menandai spam. Aturan lengkap di `AGENTS.md` dan `docs/data-model.md`.

## 11. Asumsi yang perlu divalidasi

| # | Asumsi | Cara validasi |
|---|---|---|
| A1 | Pengunjung tuli dan tunawicara lebih nyaman memakai teks dan kartu visual daripada chat bebas saat meminta bantuan. | Wawancara Fase 1, uji usability |
| A2 | Pengguna buta warna bisa membedakan kategori di peta jika ikon, bentuk, dan label teks dipakai bersama warna. | Simulator buta warna, uji usability |
| A3 | Panitia di lapangan bisa memantau permintaan bantuan lewat portal EO saat event berlangsung. | Wawancara EO, simulasi demo |
| A4 | EO mau membuat dan mengunggah denah sendiri dengan penempatan pin sederhana. | Wawancara EO |
| A5 | Pengunjung bersedia login hanya saat checkout. | Uji usability |

## 12. Rencana pengerjaan dan milestone

Libur 24 Des sampai 1 Jan **tidak dijadwalkan** (D05).

| Fase | Periode | Fokus | Exit criteria |
|---|---|---|---|
| 1. Riset dan validasi | 8-14 Des | Rangkum wawancara panitia; 1-3 wawancara dengan teman tuli, tunawicara, atau buta warna; perbarui asumsi dan prioritas | Minimal 3 percakapan nyata terdokumentasi (termasuk panitia); asumsi diperbarui |
| 2. UX/UI | 8-10 Des (revisi sampai 16 Des) | Finalisasi layar dan alur A-F; wireframe v1; panduan desain; cek simulator buta warna. Revisi layar yang belum dibangun setelah wawancara | Wireframe v1 dikumpulkan 10 Des; perubahan dari wawancara dicatat di `decisions.md` |
| 3. MVP awal | 11-17 Des | Tugas T01-T09 di `docs/tasks.md`: repo, PWA, skema DB, auth, CRUD (F04), editor peta (F05), peta pengunjung (F01), beranda dan detail (F02), kartu bicara (F08), setup Midtrans sandbox | EO membuat event dan pin; pengunjung tanpa login melihat peta dan detail event; kartu bicara offline; demo 17 Des |
| 4a. Tiket dan bantuan | 18-23 Des | Urutan: F06, F07, F09 | Alur A sampai F berjalan end-to-end di lingkungan uji |
| 4b. Sisa dan Should | 2-3 Jan | Sisa tugas 4a jika ada; F10 dan F11 (Should); rapikan aksesibilitas | Tidak ada Must terbuka |
| 5. Uji dan perbaikan | 4-7 Jan | Uji skenario pengunjung dan EO; simulator buta warna, offline, lintas perangkat dan browser; usability minimal 3 orang; perbaiki bug kritis | Kriteria rilis terpenuhi dan bukti terdokumentasi 7 Jan |
| 6. Demo Day | 8-14 Jan | Pitch deck; data contoh dan skrip demo; cadangan (video dan perangkat kedua); latihan minimal 2 kali | Demo berjalan lancar di perangkat Demo Day |

## 13. Risiko dan ketergantungan

Risiko terbesar: lingkup berat untuk waktu singkat (editor peta, pembayaran, bantuan, dan check-in berstatus Must sekaligus).

| Risiko | Dampak | Kemungkinan | Mitigasi | PIC |
|---|---|---|---|---|
| Fase 4a padat (F06, F07, F09 dalam 6 hari) | Tinggi | Tinggi | Kerjakan berurutan F06, F07, F09. Check-in punya cadangan input kode manual. Libur adalah penyangga, bukan rencana | Semua anggota |
| Editor peta memakan waktu lebih lama | Tinggi | Sedang | Batasi pada unggah denah dan pin; poligon ditunda; siapkan data pin contoh lewat seed | Peta, QA, demo |
| Integrasi Midtrans sandbox terlambat | Tinggi | Sedang | Akun dan kerangka Edge Function disiapkan di Fase 3 (T09); cadangan: mode pembayaran simulasi untuk demo | Backend dan database |
| Pengguna difabel belum sempat diwawancarai | Tinggi | Sedang | Hubungi narasumber minggu ini; cadangan: simulator buta warna + temuan panitia, keterbatasan ditulis jujur | Riset/UX |
| Libur memotong kapasitas | Sedang | Tinggi | Selesaikan semua Must sebelum 23 Des; Should hanya jika waktu ada | Semua anggota |
| Mode offline PWA tidak stabil di iOS/Safari | Sedang | Sedang | Batasi offline pada app shell, denah, kartu bicara, QR; uji di perangkat nyata sejak Fase 3 | Frontend |
| Push notification (VAPID, service worker, iOS) memakan waktu | Sedang | Sedang | Uji di Android (Chrome) lebih dulu; banner dalam aplikasi sebagai cadangan; siapkan kunci VAPID dan pustaka Web Push di Fase 3; F10 tetap Should | Frontend, Backend dan database |
| Tombol bantuan disalahgunakan | Rendah | Sedang | Batasi frekuensi per perangkat; EO dapat menandai spam | Backend dan database |

Ketergantungan: Fase 3 butuh wireframe v1 dan keputusan pustaka peta (D02). Fase 4a butuh skema DB, auth, dan CRUD event dari Fase 3. Pembayaran butuh akun Midtrans sandbox, kunci API, dan Edge Function, siap sebelum 18 Des. Fase 5 butuh semua Must selesai dan data contoh event.

## 14. Kriteria rilis (Checkpoint 3, 7 Januari 2027)

Siap didemokan jika semua butir terpenuhi, dengan bukti tersimpan:

- [ ] Semua alur Must (A sampai F) berjalan end-to-end di lingkungan demo
- [ ] G1, G2, dan G3 sudah diuji dengan bukti
- [ ] Pendaftaran, pembayaran sandbox, konfirmasi, QR, dan check-in diuji
- [ ] Permintaan bantuan muncul di portal EO beserta lokasinya, dan statusnya bisa diubah
- [ ] Jika F10 dikerjakan: push notification diterima di Android saat aplikasi tertutup
- [ ] Kartu bicara, QR tiket, dan denah bisa dibuka saat offline; kartu bicara bisa diedit saat offline
- [ ] Uji lintas perangkat dan browser (Chrome dan Safari, Android dan iOS; di ponsel lewat tunnel sementara)
- [ ] Keamanan, privasi, dan akses peran ditinjau (EO tidak bisa dibuka pengunjung; kunci API tidak terbuka)
- [ ] Tidak ada bug kritis terbuka
- [ ] Prosedur penanganan masalah saat demo siap (cadangan video dan perangkat kedua)

## 15. Peluncuran dan evaluasi

**Peluncuran:** Demo Day 14 Januari 2027 berupa pitch, demo satu alur end-to-end, dan tanya jawab.

**Strategi demo:** langsung dari localhost dengan data contoh event. Urutan: pengunjung membuka peta tanpa login, meminta bantuan dan memakai kartu bicara, memesan tiket sampai QR, EO memproses bantuan dan check-in.

**Materi komunikasi:** pitch deck (masalah, pengguna, model bisnis, manfaat sosial, hasil uji), skrip demo, video cadangan. Penilaian: MS menilai kelayakan bisnis; TIM menilai efektivitas produk dan dampak sosial.

**Pemantauan:** manual. Selama latihan dan demo, catat error dan waktu muat.

**Metrik evaluasi:** tingkat keberhasilan tugas pada uji usability; waktu menyelesaikan tugas; jumlah bug kritis; masukan pengguna uji.

## 16. Pertanyaan terbuka

Daftar lengkap beserta nilai bawaan ada di `docs/decisions.md` (Q1 sampai Q5).
