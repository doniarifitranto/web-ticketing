# F05 Editor peta EO [Must]

Pengguna: EO. Alur: E. Layar: Editor Peta. Data: `events` (`map_image_path`, `map_width`, `map_height`), `map_pins`. File: Supabase Storage.

## Perilaku
- EO mengunggah satu gambar denah per event (PNG, JPG, atau WebP, maksimal 5 MB, D11). Aplikasi menyimpan lebar dan tinggi gambar.
- Mengklik atau mengetuk denah menambah pin. EO mengisi nama, kategori (daftar di `docs/data-model.md`), deskripsi, dan opsional menghubungkan ke booth.
- EO bisa mengedit, menggeser, dan menghapus pin. Koordinat disimpan relatif (0 sampai 1).
- Ada daftar pin di samping editor (alternatif teks) agar semua pin bisa diedit tanpa mengklik denah.
- **Pratinjau** menampilkan tampilan pengunjung (F01) untuk event tersebut.
- Mengganti denah: pin tetap di koordinat relatifnya dan ada peringatan teks bahwa posisi pin mungkin perlu disesuaikan.
- Hanya EO pemilik event yang bisa mengunggah dan mengedit.

## Di luar lingkup
Poligon, gambar manual, banyak lantai, impor denah dari format lain.

## Selesai jika
- [ ] EO mengunggah denah, menambah, mengedit, menggeser, dan menghapus pin, lalu melihat pratinjau.
- [ ] Pin yang dibuat EO tampil di peta pengunjung di posisi yang sama.
- [ ] Unggahan berformat atau berukuran tidak valid ditolak dengan pesan teks jelas.
- [ ] EO lain tidak bisa mengubah denah atau pin event ini.
- [ ] Semua pin bisa dikelola lewat daftar tanpa menyentuh denah.
