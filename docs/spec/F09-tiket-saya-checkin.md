# F09 Tiket Saya dan check-in [Must]

Pengguna: pengunjung (login), EO. Alur: B (akhir), F. Layar: Tiket Saya, Check-in (EO). Data: `tickets`.

## Perilaku (pengunjung, Tiket Saya)
- Menampilkan semua tiket milik pengguna login: event, tipe tiket, status (belum dipakai atau sudah dipakai, dengan ikon dan teks), kode QR, dan `short_code`.
- QR dan data tiket disimpan untuk offline setelah halaman dibuka sekali saat online.

## Perilaku (EO, Check-in)
- EO memilih event miliknya, lalu memindai QR dengan kamera. Memerlukan HTTPS (localhost atau tunnel).
- Hasil ditampilkan sebagai teks dan ikon: **valid** (lalu `checked_in_at` terisi), **sudah dipakai**, **tidak valid**. Getar singkat jika didukung perangkat.
- Pemindaian pertama yang valid menandai tiket dipakai secara atomik. Tiket event lain atau token tidak dikenal menghasilkan "tidak valid".
- **Cadangan:** EO bisa memasukkan `short_code` secara manual jika kamera atau pemindaian bermasalah.

## Di luar lingkup
Transfer tiket, unduh tiket PDF, pemindaian massal, batalkan check-in.

## Selesai jika
- [ ] Tiket muncul di Tiket Saya setelah pembayaran berhasil, dengan QR yang bisa dibuka saat offline.
- [ ] EO memindai QR: pemindaian pertama menghasilkan "valid", pemindaian kedua "sudah dipakai", token acak "tidak valid".
- [ ] EO tidak bisa memeriksa tiket event milik EO lain.
- [ ] Input `short_code` manual menghasilkan hasil validasi yang sama dengan pemindaian.
- [ ] Hasil validasi bisa dibedakan tanpa warna.
- [ ] Jumlah check-in di dasbor (F04) bertambah sesuai.
