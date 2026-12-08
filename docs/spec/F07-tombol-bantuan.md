# F07 Tombol bantuan dan Pusat Bantuan [Must]

Pengguna: pengunjung (tanpa login), EO. Alur: C, F. Layar: Bantuan (tombol melayang), Pusat Bantuan (EO). Data: `help_requests`.

## Perilaku (pengunjung)
- Tombol bantuan melayang tampil di semua halaman portal pengunjung dengan ikon dan label teks.
- Alurnya: pilih kategori (`help_category`), konfirmasi lokasi (pilih dari daftar pin terdekat, atau ketuk titik di denah), kirim.
- Status ditampilkan sebagai teks dan ikon: terkirim, diterima, selesai. Status terbaru muncul tanpa muat ulang halaman (Supabase Realtime).
- Maksimal 3 permintaan per 10 menit per perangkat per event. Permintaan ke-4 ditolak dengan pesan teks yang jelas.
- Jika perangkat offline, tombol Kirim tidak mengantre diam-diam; tampilkan pesan teks dan tawarkan Kartu Bicara (F08).
- Tidak ada kolom teks bebas.

## Perilaku (EO, Pusat Bantuan)
- Daftar permintaan event milik EO, terbaru di atas, menampilkan kategori, lokasi (nama pin dan posisi di peta), waktu, dan status.
- Permintaan baru muncul tanpa muat ulang (Realtime).
- EO mengubah status (terkirim, diterima, selesai) dan menandai spam. Ada **balasan cepat** berupa pilihan teks tetap (mis. "Petugas menuju lokasi Anda") yang tampil di status pengunjung.

## Di luar lingkup
Chat dua arah, lampiran foto atau suara, penugasan ke petugas tertentu.

## Selesai jika
- [ ] Permintaan dari perangkat pengunjung muncul di Pusat Bantuan EO beserta lokasinya dalam 5 detik.
- [ ] EO mengubah status dan pengunjung melihat status baru tanpa muat ulang.
- [ ] Permintaan ke-4 dalam 10 menit dari perangkat yang sama ditolak dengan pesan teks.
- [ ] Permintaan yang ditandai spam tidak muncul di daftar aktif EO.
- [ ] Semua status dan kategori terbedakan di simulator buta warna.
- [ ] Pengunjung tidak bisa membaca permintaan orang lain.
