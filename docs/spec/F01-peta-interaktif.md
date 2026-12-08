# F01 Peta interaktif (tampilan pengunjung) [Must]

Pengguna: pengunjung (tanpa login). Alur: A. Layar: Detail Event (tab Peta), Peta Interaktif. Data: `events`, `map_pins`, `booths`.

## Perilaku
- Terbuka tanpa login, hanya untuk event berstatus `terbit`.
- Menampilkan gambar denah dengan pin (Leaflet CRS Simple). Bisa digeser dan di-zoom dengan sentuhan dan tombol +/-.
- Setiap pin memakai ikon berbentuk berbeda per kategori **dan** label teks nama. Ada legenda (ikon + teks kategori).
- Ada pencarian nama tempat, filter kategori, dan **daftar tempat** sebagai alternatif teks. Semua yang bisa dilakukan lewat peta bisa dilakukan lewat daftar.
- Memilih pin atau item daftar membuka panel detail: nama, kategori, deskripsi, dan booth terkait jika ada.
- Target sentuh pin dan kontrol minimal 44x44 px.
- Denah dan data pin disimpan untuk offline setelah event dibuka sekali saat online.

## Di luar lingkup
Navigasi rute, lokasi GPS pengguna, poligon area, peta ruangan bertingkat.

## Selesai jika
- [ ] Dari Detail Event, pengunjung tanpa akun menemukan satu tempat dalam 3 langkah atau kurang (tab Peta, pilih kategori/ketik nama, pilih tempat). Ini mengukur G1.
- [ ] Semua kategori pin tetap terbedakan di Emulate vision deficiencies, termasuk achromatopsia (G3).
- [ ] Semua tempat bisa ditemukan dan dibuka dari daftar tanpa menyentuh peta.
- [ ] Event `draf` tidak bisa dibuka dari peta publik.
- [ ] Denah, pin, dan panel detail tampil saat offline untuk event yang sudah pernah dibuka.
