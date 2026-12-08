# F08 Kartu bicara [Must]

Pengguna: pengunjung (tanpa login, bisa offline). Alur: C (cadangan), D. Layar: Kartu Bicara. Data: tersimpan di perangkat (tidak di database).

## Perilaku
- Kartu bawaan tampil sebagai daftar. Memilih kartu menampilkannya **layar penuh** dengan teks besar berkontras tinggi dan tombol kembali yang jelas.
- Kartu bawaan (D11, bisa diubah): "Tolong bantu saya", "Di mana toilet?", "Saya tuli. Mohon tulis atau tunjukkan lewat layar", "Saya tunawicara. Mohon beri saya waktu", "Tolong tunjukkan pintu keluar", "Terima kasih".
- Pengguna bisa menambah, mengedit, dan menghapus kartu (maksimal 140 karakter per kartu). Ada aksi "Pulihkan kartu bawaan".
- Kartu disimpan di penyimpanan perangkat. Berfungsi sepenuhnya tanpa internet dan tanpa login, termasuk menambah dan mengedit.
- Bisa dibuka dari menu bantuan di semua halaman.

## Di luar lingkup
Text-to-speech, ilustrasi isyarat, sinkronisasi kartu antar perangkat, kategori kartu.

## Selesai jika
- [ ] Kartu bisa dibuka layar penuh, ditambah, diedit, dan dihapus saat perangkat offline.
- [ ] Kartu buatan pengguna masih ada setelah aplikasi ditutup dan dibuka lagi.
- [ ] Teks kartu terbaca jelas (kontras minimal 4,5:1) dan bisa diperbesar tanpa terpotong.
- [ ] Tidak membutuhkan login.
