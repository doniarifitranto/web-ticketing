# F10 Siaran pengumuman dan push notification [Should]

Pengguna: EO, pengunjung (tanpa login). Alur: F. Layar: Kirim Pengumuman (EO), Jadwal dan Pengumuman (pengunjung). Data: `announcements`, `push_subscriptions`. Edge Function: `send-announcement` (lihat `docs/tech-stack.md`).

## Perilaku (EO)
- EO menulis pengumuman (judul dan isi teks) untuk satu event miliknya lalu mengirim.
- Saat dikirim, pengumuman disimpan dan dikirim sebagai push notification ke semua pengunjung yang berlangganan event tersebut.

## Perilaku (pengunjung)
- Pengumuman tampil di daftar pada halaman Jadwal dan Pengumuman, terbaru di atas.
- **Berlangganan notifikasi:** di Detail Event ada tombol "Aktifkan notifikasi pengumuman" dengan penjelasan singkat dalam teks. Izin notifikasi browser **hanya diminta setelah tombol ditekan**, tidak otomatis saat halaman dibuka. Tidak perlu login (D16).
- **Saat aplikasi tertutup atau di latar belakang:** pengunjung yang berlangganan menerima **push notification** berisi judul dan isi pengumuman, dengan pola getar bila didukung perangkat (D16). Menekan notifikasi membuka aplikasi di halaman Jadwal dan Pengumuman event tersebut.
- **Saat aplikasi terbuka:** muncul **banner teks dalam aplikasi** (Supabase Realtime) dan getar singkat bila didukung. Banner bisa ditutup dan tidak hanya mengandalkan warna.
- Pengunjung bisa berhenti berlangganan dari tombol yang sama. Status langganan (aktif atau tidak) ditampilkan sebagai teks.
- **iOS:** push hanya bekerja jika PWA sudah dipasang ke Layar Utama (iOS/iPadOS 16.4 ke atas). Jika belum dipasang, tombol berlangganan menampilkan instruksi teks cara memasangnya. Banner dalam aplikasi tetap bekerja sebagai cadangan.
- Perangkat tanpa dukungan push menampilkan pesan teks bahwa notifikasi tidak tersedia; pengumuman tetap terbaca di daftar.
- Semua pengumuman berupa teks. Tidak ada informasi yang hanya berupa suara.

## Di luar lingkup
Pengumuman terjadwal, target per kelompok pengunjung, lampiran, pengaturan jenis notifikasi, notifikasi selain pengumuman (mis. status bantuan).

## Selesai jika
- [ ] Pengumuman dari EO muncul di daftar pengunjung dan sebagai banner di perangkat yang sedang membuka event, tanpa muat ulang.
- [ ] Perangkat Android (Chrome) yang berlangganan menerima push notification saat aplikasi **tertutup**, dan menekannya membuka halaman pengumuman event yang benar.
- [ ] Izin notifikasi hanya diminta setelah pengunjung menekan tombol berlangganan.
- [ ] Pengunjung bisa berhenti berlangganan dan tidak menerima notifikasi lagi.
- [ ] Pengunjung event lain atau yang tidak berlangganan tidak menerima notifikasi ini.
- [ ] Langganan yang sudah tidak berlaku dihapus otomatis saat pengiriman gagal karena langganan kedaluwarsa.
- [ ] Di iOS yang belum memasang PWA, pengunjung melihat instruksi teks, dan banner dalam aplikasi tetap bekerja.
- [ ] Hanya EO pemilik event yang bisa mengirim pengumuman; `VAPID_PRIVATE_KEY` tidak ada di frontend atau repo.
