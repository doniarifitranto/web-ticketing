# F03 Login dan daftar [Must]

Pengguna: pengunjung (daftar dan login), EO (hanya login dengan akun khusus). Alur: B, E. Layar: Masuk dan Daftar (pengunjung), Masuk EO. Data: `profiles`, Supabase Auth.

## Perilaku (pengunjung)
- Pengunjung mendaftar dan masuk dengan email dan kata sandi lewat Supabase Auth.
- Pengunjung hanya diminta login saat checkout atau membuka Tiket Saya. Setelah login, pengunjung kembali ke langkah sebelumnya (mis. checkout) dengan pilihan tiket tetap ada.
- Pendaftaran selalu membuat `profiles` dengan peran `pengunjung`. Peran tidak bisa dipilih atau dikirim dari klien.

## Perilaku (EO)
- **Tidak ada pendaftaran EO** di aplikasi. Tidak ada halaman, tombol, atau tautan untuk mendaftar sebagai penyelenggara (D09).
- Akun EO adalah **akun khusus** yang dibuat manual oleh tim (lewat dashboard Supabase Auth atau seed), lalu diberi peran `eo` di `profiles`. Kata sandi akun EO tidak boleh ditulis di repo.
- EO masuk lewat halaman **Masuk EO** yang terpisah dari halaman login pengunjung (hanya login, tanpa pilihan daftar).
- Portal EO hanya bisa diakses akun dengan peran `eo`. Pengunjung yang membuka alamat portal EO, atau mencoba masuk lewat Masuk EO, melihat halaman "tidak berhak" berupa teks.
- Akun EO dipakai untuk portal penyelenggara dan tidak untuk membeli tiket (F06 hanya untuk peran `pengunjung`).

## Umum
- Pesan error berupa teks jelas (mis. "Kata sandi salah, coba lagi") tanpa bergantung pada warna merah. Setiap kolom punya label teks.
- Peran diperiksa di sisi server (lihat `docs/data-model.md`).

## Di luar lingkup
Pendaftaran atau verifikasi EO, login sosial, lupa kata sandi lanjutan di luar bawaan Supabase, multi-peran per akun, halaman manajemen akun EO.

## Selesai jika
- [ ] Pengunjung bisa daftar, masuk, dan keluar.
- [ ] Pengunjung belum login yang menekan Pesan diarahkan ke Masuk/Daftar lalu kembali ke checkout dengan pilihan tiket tetap.
- [ ] Peta, detail event, tombol bantuan, dan kartu bicara bisa dipakai tanpa login.
- [ ] Tidak ada jalur di UI untuk mendaftar sebagai EO.
- [ ] Pendaftaran pengunjung yang mencoba menyisipkan peran `eo` (mis. lewat metadata atau panggilan API langsung) tetap menghasilkan peran `pengunjung`.
- [ ] Akun EO yang dibuat manual bisa masuk lewat Masuk EO dan membuka portal EO.
- [ ] Pengunjung login tidak bisa membuka portal EO, baik lewat UI maupun akses data langsung.
- [ ] Semua pesan error terbaca tanpa warna.
