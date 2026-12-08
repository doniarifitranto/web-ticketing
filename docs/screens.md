# Daftar Layar

Layar dikelompokkan per portal. Kolom F menunjukkan spec yang mengatur perilakunya. Wireframe v1 dikumpulkan 10 Des dan boleh direvisi sampai 16 Des (D13).

## Portal pengunjung (tanpa login)

| ID | Layar | Isi | F |
|---|---|---|---|
| V1 | Beranda dan Temukan Event | Pencarian, kategori waktu, kartu event, filter aksesibilitas | F02 |
| V2 | Detail Event | Tab Info, Jadwal, Peta, Tiket, bagian Aksesibilitas | F02 |
| V3 | Peta Interaktif | Pin ikon dan label, pencarian tempat, daftar tempat, legenda, panel detail | F01 |
| V4 | Jadwal dan Pengumuman | Daftar sesi dan pengumuman; tombol aktifkan/matikan notifikasi pengumuman (F10) | F02, F10 |
| V5 | Kartu Bicara | Daftar kartu dan tampilan layar penuh, offline | F08 |
| V6 | Bantuan | Tombol melayang di semua halaman; pilih kategori, konfirmasi lokasi, status | F07 |
| V7 | Pengaturan Tampilan | Ukuran teks, kontras tinggi, palet, kurangi animasi | F11 |

## Portal pengunjung (perlu login)

| ID | Layar | Isi | F |
|---|---|---|---|
| L1 | Masuk dan Daftar (pengunjung) | Muncul saat checkout atau membuka Tiket Saya | F03 |
| L2 | Pilih Tiket dan Checkout | Tipe, jumlah, ringkasan, tombol bayar | F06 |
| L3 | Status Pembayaran | Status dengan teks dan ikon | F06 |
| L4 | Tiket Saya | Daftar tiket, QR, `short_code`, status | F09 |

## Portal penyelenggara (perlu login, peran `eo`)

| ID | Layar | Isi | F |
|---|---|---|---|
| E1 | Masuk EO | Hanya login untuk akun khusus EO; tanpa pendaftaran | F03 |
| E2 | Dasbor Event | Daftar event, status draf/terbit, jumlah tiket terjual dan check-in (angka saja) | F04 |
| E3 | Buat dan Edit Event | Info event, sesi, tipe tiket, penanda aksesibilitas | F04 |
| E4 | Editor Peta | Unggah denah, tempatkan pin, daftar pin, pratinjau | F05 |
| E5 | Kelola Booth | CRUD booth | F04 |
| E6 | Pusat Bantuan | Daftar permintaan, lokasi di peta, ubah status, balasan cepat, tandai spam | F07 |
| E7 | Check-in | Pindai QR, input kode manual, hasil validasi | F09 |
| E8 | Kirim Pengumuman (Should) | Judul dan isi | F10 |
