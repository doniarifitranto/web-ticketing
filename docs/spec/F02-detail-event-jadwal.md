# F02 Beranda, detail event, dan jadwal [Must]

Pengguna: pengunjung (tanpa login). Alur: A, B (awal). Layar: Beranda dan Temukan Event, Detail Event, Jadwal dan Pengumuman. Data: `events`, `sessions`, `ticket_types`.

## Perilaku
- Beranda: daftar kartu event `terbit`, pencarian judul, filter kategori waktu (mendatang), dan filter aksesibilitas (berdasarkan `accessibility_tags`).
- Detail Event memiliki tab: **Info** (judul, tanggal, lokasi, deskripsi, kapasitas), **Jadwal** (daftar sesi terurut waktu, tampilan teks), **Peta** (F01), **Tiket** (daftar tipe tiket dan harga, tombol Pesan menuju F06), dan bagian **Aksesibilitas** (penanda dari `accessibility_tags` ditampilkan sebagai ikon + teks).
- Halaman Jadwal dan Pengumuman menampilkan sesi event dan, bila F10 selesai, daftar pengumuman. Tanpa F10, bagian pengumuman menampilkan pesan teks bahwa belum ada pengumuman.
- Sesi yang punya `location_pin_id` menampilkan tautan "Lihat di peta".
- Semua informasi berupa teks. Tidak ada informasi yang hanya berupa warna atau suara.

## Di luar lingkup
Agenda pribadi, pengingat sesi, linimasa visual lanjutan.

## Selesai jika
- [ ] Beranda hanya menampilkan event `terbit`; event baru yang diterbitkan EO langsung muncul.
- [ ] Filter aksesibilitas menyaring event dengan benar.
- [ ] Semua tab Detail Event berfungsi tanpa login.
- [ ] Sesi tampil terurut dan "Lihat di peta" membuka pin yang benar.
- [ ] Halaman tetap terbaca pada teks diperbesar 200%.
