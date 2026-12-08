# F04 CRUD event, sesi, booth, tipe tiket, dan dasbor sederhana [Must]

Pengguna: EO. Alur: E. Layar: Dasbor Event, Buat dan Edit Event, Kelola Booth. Data: `events`, `sessions`, `booths`, `ticket_types`.

## Perilaku
- EO membuat, melihat, mengubah, dan menghapus event miliknya. Kolom sesuai `docs/data-model.md`.
- Di Buat/Edit Event, EO mengelola **sesi** (jadwal), **tipe tiket** (nama, harga, kuota), dan memilih `accessibility_tags`.
- **Kelola Booth:** CRUD booth per event.
- Status `draf` dan `terbit`. Event `draf` tidak tampil ke publik. Event baru bisa `terbit` hanya jika punya minimal satu tipe tiket dan semua kolom wajib terisi.
- **Dasbor Event sederhana:** daftar event milik EO, status, jumlah tiket terjual, dan jumlah check-in. Hanya angka, tanpa grafik atau laporan.
- Validasi dengan pesan teks per kolom (mis. akhir sebelum awal, kuota melebihi kapasitas).
- Perubahan pada event `terbit` langsung terlihat di portal pengunjung.
- Menghapus event yang sudah punya pesanan dibatasi: tampilkan pesan bahwa event tidak bisa dihapus (pembatalan event di luar lingkup).

## Di luar lingkup
Event berulang, pembatalan event, arsip otomatis, grafik dan analitik.

## Selesai jika
- [ ] EO membuat event lengkap dengan sesi, booth, dan tipe tiket, lalu menerbitkannya; event muncul di Beranda pengunjung.
- [ ] Event `draf` tidak tampil ke pengunjung, dan EO lain tidak bisa melihat atau mengubahnya.
- [ ] Mengubah judul atau jadwal event `terbit` langsung terlihat di portal pengunjung.
- [ ] Event tanpa tipe tiket tidak bisa diterbitkan dan alasannya dijelaskan lewat teks.
- [ ] Dasbor menampilkan jumlah tiket terjual dan check-in yang sesuai data.
