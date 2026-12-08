# F11 Pengaturan tampilan [Should]

Pengguna: pengunjung (tanpa login). Layar: Pengaturan Tampilan. Data: tersimpan di perangkat.

## Perilaku
- Pengaturan: ukuran teks (4 tingkat, setara 100% sampai 200%), kontras tinggi (aktif atau tidak), palet ramah buta warna (pilih dari palet yang disediakan), dan kurangi animasi.
- Pengaturan tersimpan di perangkat dan berlaku tanpa login. Berlaku di seluruh aplikasi, termasuk kartu bicara dan peta.
- "Kurangi animasi" juga aktif otomatis jika sistem perangkat meminta `prefers-reduced-motion`.
- Pengaturan ini adalah **tambahan**. Kebutuhan dasar aksesibilitas (kontras AA, ikon dan label, target sentuh, teks bisa diperbesar sampai 200%) tetap harus terpenuhi tanpa mengubah pengaturan apa pun.

## Di luar lingkup
Tema warna kustom, sinkronisasi pengaturan antar perangkat.

## Selesai jika
- [ ] Setiap pengaturan langsung mengubah tampilan dan tetap tersimpan setelah aplikasi ditutup dan dibuka lagi.
- [ ] Pada ukuran teks terbesar, tata letak tidak rusak dan tidak ada teks terpotong.
- [ ] Mode kontras tinggi memenuhi rasio kontras yang lebih tinggi dari 4,5:1 pada teks utama.
- [ ] Palet ramah buta warna tetap membedakan semua kategori (diuji di simulator).
