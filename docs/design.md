# Design System: Event Ticketing Ramah Difabel

Sumber: `Design_System_Web_Ticketing.pdf` (PWA tiket event). Dokumen ini adalah versi teks untuk dibaca agent. Bagian 1 sampai 8 mengikuti PDF; bagian 9 berisi temuan tambahan hasil pemeriksaan; bagian 10 berisi hal yang belum ditentukan.

Satu tampilan untuk semua pengunjung. Dirancang untuk teman tuli, tunawicara, dan buta warna: informasi selalu lewat **ikon + bentuk + teks**, tidak pernah warna saja, tidak pernah suara saja.

## Cara memakai
- Pakai **token** di bawah (nama diawali `$`). Jangan menulis kode warna, ukuran, atau jarak langsung di komponen.
- Jika komponen yang dibutuhkan tidak ada di dokumen ini, ikuti prinsip dan aturan di bagian 8, lalu catat komponennya di `docs/decisions.md`.
- Komponen visual aslinya ada di file desain (halaman terakhir PDF: "Sumber komponen"). Agent tidak punya akses ke file itu, jadi gunakan spesifikasi teks ini.

## 1. Warna

Warna tidak pernah menjadi satu-satunya pembeda. Setiap warna status dan kategori dipasangkan dengan ikon berbentuk berbeda dan label teks.

### Netral dan aksi

| Token | Nilai | Kegunaan | Kontras (dihitung) |
|---|---|---|---|
| `$primary` | `#243642` | Tombol utama, nav aktif, tombol bantuan | 12,5:1 di putih |
| `$text-primary` | `#17222B` | Teks utama | 16,2:1 di putih |
| `$text-secondary` | `#46555F` | Teks sekunder | 7,7:1 di putih |
| `$surface` | `#E2F1E7` | Latar panel | Latar, bukan teks |
| `$border` | `#C4CED6` | Garis pemisah dekoratif | 1,6:1 di putih (lihat bagian 9) |

### Status (selalu bersama ikon dan teks)

| Token | Nilai | Kontras (dihitung) |
|---|---|---|
| `$success` | `#00785A` | 5,5:1 di putih, 4,7:1 di `$surface` |
| `$warning` | `#7A5200` | 6,9:1 di putih, 5,9:1 di `$surface` |
| `$error` | `#B23A00` | 6,0:1 di putih, 5,1:1 di `$surface` |
| `$info` | `#0072B2` | 5,2:1 di putih, **4,4:1 di `$surface` (jangan dipakai untuk teks di atas `$surface`)** |

Catatan: di PDF baris Info tertulis `$primary`; itu salah ketik. Token yang benar adalah `$info`.

### Kategori peta (palet Okabe-Ito, aman buta warna)

| Token | Nilai | Kategori | Bentuk |
|---|---|---|---|
| `$cat-toilet` | `#0072B2` | Toilet | Persegi |
| `$cat-booth` | `#E69F00` | Booth | Lingkaran |
| `$cat-panggung` | `#009E73` | Panggung | Segitiga |
| `$cat-pintu` | `#56B4E9` | Pintu | Belah ketupat |
| `$cat-medis` | `#D55E00` | Medis | Heksagon |
| `$cat-info` | `#CC79A7` | Info | Pentagon |

## 2. Tipografi

| Keluarga | Dipakai untuk |
|---|---|
| Hanken Grotesk | Judul |
| Public Sans | Teks antarmuka |
| IBM Plex Mono | Kode tiket dan kode check-in |

Ukuran minimum 13 px. Semua teks harus tetap terbaca saat diperbesar 200%.

| Gaya | Ukuran / berat (px) | Contoh pemakaian |
|---|---|---|
| Judul layar besar | 40 / 800 | "Ramah untuk semua" |
| Judul halaman | 32 / 800 | "Festival Kota Lama" |
| Judul bagian | 24 / 700 | "Pilih Tiket" |
| Judul kartu | 20 / 700 | "Panggung B" |
| Teks isi | 16 / 400 | Deskripsi tempat dan event |
| Teks pendukung | 14 / 400 | "Tunjukkan QR ini ke panitia di pintu masuk." |
| Label form dan tombol | 14 / 600 | "Kategori bantuan" |
| Minimum | 13 / 400 | "Diperbarui 2 menit lalu". **Bukan untuk informasi penting** |
| Kode check-in manual | 18 / 500 (IBM Plex Mono) | `TKT-8F3K2Q` |

Tinggi baris tidak ditentukan di PDF. Bawaan yang disarankan: sekitar 1,5 untuk teks isi, 1,2 sampai 1,3 untuk judul.

## 3. Spasi, radius, dan target sentuh

| Token | Nilai | | Token radius | Nilai |
|---|---|---|---|---|
| `xs` | 4 px | | `none` | 0 |
| `sm` | 8 px | | `sm` | 4 px |
| `md` | 16 px | | `lg` | 8 px |
| `lg` | 24 px | | | |
| `xl` | 32 px | | | |

- Target sentuh minimum **44 x 44 px** untuk semua tombol, pin peta, dan item navigasi, meskipun ikonnya lebih kecil.
- Jarak antar target minimal **8 px** agar tidak salah tekan.
- Contoh: 48 px lolos, 24 px terlalu kecil.

## 4. Tombol

- Tinggi **48 px**. Label selalu teks; ikon hanya penguat makna.
- **Satu aksi primary per layar.**
- Contoh label di desain: Pilih Tiket (primary, isi gelap `$primary`, ikon tiket), Simpan, Batal, Lihat Jadwal, Hapus. Gaya visual tiap varian mengikuti komponen sumber desain. Pada Pusat Bantuan, tombol "Terima" berisi terang dengan ikon tangan dan tombol "Selesai" bergaris dengan ikon centang.
- **Nonaktif:** teks tetap terbaca dan alasannya ditulis di dekat tombol. Tidak hanya warna pudar.

### Tombol Bantuan (F07)
- Mengambang di **kanan bawah semua layar pengunjung**, termasuk saat offline.
- Warna gelap netral supaya tidak tertukar dengan pin kategori (padanan terdekat: `$primary`).
- Label teks di bawah ikon. Area sentuh **64 px**.
- Saat offline, tombol ini menawarkan Kartu Bicara.

## 5. Form dan input

- Label **selalu di atas** kolom dan tidak hilang saat mengetik.
- Error selalu **ikon + pesan teks** yang menjelaskan cara memperbaiki, bukan hanya border merah. Contoh: "Email tidak valid. Contoh: nama@email.com". Teks bantuan sebelum mengetik, contoh: "Format: nama@email.com".
- Fokus keyboard terlihat jelas (border 2 px).
- Kolom pencarian tempat: "Cari tempat… mis. toilet" (F01).
- **Stepper jumlah tiket (F06):** tombol 44 px dengan label aksesibilitas "Kurangi jumlah" dan "Tambah jumlah". Nilai dibaca screen reader sebagai "2 tiket".
- Contoh kolom "Kode promo (segera)" dengan teks "Belum tersedia" di PDF hanya memperlihatkan keadaan nonaktif. **Kode promo di luar lingkup MVP (F06): jangan ditampilkan di layar.**

## 6. Navigasi

- Tab aktif ditandai **garis tebal + teks tebal**, bukan warna saja.
- Target minimal 44 px.
- **Tab Detail Event (F02):** contoh di desain Info, Jadwal, Peta. Membuka tab Peta adalah langkah 1 dari 3 pada tujuan G1.
- **Nav bawah pengunjung** (lebar ponsel 390 px): Beranda, Peta, Tiket, Bantuan. Item aktif: ikon, label tebal, dan **pil latar** sebagai penanda bentuk.

## 7. Pin peta, status, alert, dan kartu

### Pin peta (F01/F05)
- Setiap kategori = warna Okabe-Ito + **bentuk unik** + ikon + label teks. Bentuk dan label tetap membedakan kategori saat warna hilang total (G3).
- Area sentuh pin **48 px**.
- Setiap pin punya **padanan teks** di daftar yang bisa dicari.
- Contoh panel tempat: "Toilet B", "± 120 m · sisi timur panggung".

### Status bantuan (F07)
Dibedakan tiga lapis: **ikon berbeda**, **gaya border berbeda**, dan **label teks**.

| Status | Border | Ikon | Label |
|---|---|---|---|
| Terkirim | Putus-putus | Pesawat kertas (kirim) | Terkirim |
| Diterima | Garis | Tangan | Diterima |
| Selesai | Isi | Centang | Selesai |

Urutan: Terkirim, Diterima, Selesai. Dipantau pengunjung tanpa login. Status tiket "Belum check-in" memakai ikon jam dengan border putus-putus.

### Alert (F10, F06)
Selalu **ikon + judul + pesan**, tidak pernah warna saja. Empat jenis: Info, Berhasil, Perhatian, Gagal (memakai `$info`, `$success`, `$warning`, `$error`). Ikon tiap jenis harus berbeda bentuk (usulan: huruf i dalam lingkaran, centang dalam lingkaran, segitiga seru, silang dalam lingkaran). Contoh teks dari desain:

| Jenis | Judul | Pesan |
|---|---|---|
| Info | Jadwal dipindah | Pertunjukan pukul 19.00 pindah ke Panggung B. Lihat tab Jadwal. |
| Berhasil | Pembayaran diterima | Tiket kamu sudah terbit. Buka menu Tiket Saya untuk melihat QR. |
| Perhatian | Kamu sedang offline | Kartu bicara, QR tiket, dan denah yang pernah dibuka tetap bisa dipakai. |
| Gagal | Kode tiket tidak ditemukan | Periksa kembali kode, atau minta panitia memindai ulang QR kamu. |

### Kartu
| Kartu | Fitur | Isi |
|---|---|---|
| Kartu event | F02 | Gambar, judul "Festival Kota Lama 2027", tanggal (ikon kalender), lokasi (ikon pin), "Mulai dari" harga, tombol Pilih Tiket |
| Kartu tiket (QR offline) | F09 | Kepala gelap "TIKET SAYA · REGULER · 1 TIKET" dan judul event, QR, kode `TKT-8F3K2Q` (mono), teks "Tunjukkan ke panitia · bisa dibuka offline", status "Belum check-in" |
| Kartu bicara layar penuh | F08 | Latar gelap, label "KARTU BICARA", tombol tutup (X), teks pesan sangat besar, keterangan "Tunjukkan layar ini ke orang di sekitar. Bekerja tanpa internet." |
| Kartu permintaan bantuan (EO) | F07 | Ikon kategori (mis. heksagon medis), judul "Bantuan medis", "2 menit lalu · tanpa akun", status, lokasi teks + nomor pin ("Dekat Panggung B · pin M2"), tombol berlabel Terima dan Selesai |

Di Pusat Bantuan EO: lokasi selalu teks + nomor pin, status diubah lewat tombol berlabel. **Tidak ada aksi yang hanya berupa ikon.**

Format tampil kode tiket: awalan `TKT-` diikuti `short_code`. Contoh di desain memakai 6 karakter; panjang sebenarnya mengikuti `docs/data-model.md`.

## 8. Aturan aksesibilitas (selalu aktif)

Kebutuhan dasar dari PRD bagian 9, **bukan** fitur opsional F11. Berlaku di setiap layar untuk semua pengunjung.

- Kontras teks minimal 4,5:1 (WCAG AA); teks besar minimal 3:1.
- Target sentuh minimal 44 x 44 px; jarak antar target minimal 8 px.
- Status dan kategori selalu: ikon berbentuk berbeda + label teks.
- Tidak ada informasi hanya suara: pengumuman berupa teks, video bersubtitle.
- Teks bisa diperbesar sampai 200% tanpa informasi hilang.
- Navigasi keyboard penuh; fokus terlihat jelas (border 2 px).
- Hormati pengaturan kurangi animasi dari sistem.
- Bahasa Indonesia sederhana; pesan error menjelaskan cara memperbaiki.
- Wajib bisa offline: kartu bicara (termasuk edit), QR tiket, denah dan pin yang pernah dibuka, dan app shell. Tombol Bantuan saat offline menawarkan Kartu Bicara.

**Jangan:** titik merah, kuning, hijau tanpa label (tidak terbaca pengguna buta warna, ambigu bagi semua orang).
**Lakukan:** ikon + bentuk + teks. Contoh Terkirim, Diterima, Selesai: ikon berbeda, gaya border berbeda, dan label teks, tetap terbedakan di mode hitam-putih.

## 9. Temuan tambahan dari pemeriksaan kontras (bukan dari PDF)

Dihitung dengan rumus rasio kontras WCAG. Semua pasangan teks utama di PDF lulus, tetapi ada empat hal yang perlu diperhatikan agar aturan bagian 8 benar-benar terpenuhi:

1. **Teks `$info` (`#0072B2`) di atas `$surface`** hanya 4,4:1, di bawah 4,5:1. Pakai `$text-primary` untuk teks di atas `$surface`, dan batasi `$info` pada latar putih.
2. **`$border` (`#C4CED6`)** hanya 1,6:1 di putih. Aman untuk garis pemisah dan batas kartu, tetapi **tidak boleh menjadi satu-satunya penanda batas kolom input atau tombol** (butuh minimal 3:1 untuk komponen antarmuka). Beri batas kolom input warna `$text-secondary`.
3. **Isi pin kategori** terhadap latar putih: booth 2,3:1, pintu 2,3:1 (di bawah 3:1), panggung 3,4:1, medis 3,9:1, info 3,1:1, toilet 5,2:1. Karena itu beri setiap pin **garis tepi 2 px `$text-primary`** agar bentuknya selalu terlihat jelas, dan jangan mengandalkan warna isi saja.
4. **Warna ikon di dalam pin:** putih pada toilet dan medis; `$text-primary` pada booth, panggung, pintu, dan info. Semua pasangan ini lulus 3:1 untuk elemen grafis.

Nilai rasio di PDF sedikit lebih rendah dari hasil hitung (mis. `$primary` tertulis 12,0:1, hitungan 12,5:1). Itu aman, jadi cukup pakai nilai di dokumen ini.

## 10. Hal yang belum ditentukan (nilai bawaan sementara)

| Hal | Bawaan sementara |
|---|---|
| Tombol Bantuan melayang (kanan bawah) dan item "Bantuan" di nav bawah sama-sama ada, dan bisa saling menutupi | Tombol melayang ditempatkan di atas nav bawah dengan jarak minimal 8 px dan disembunyikan di layar Bantuan itu sendiri (Q7) |
| Item "Peta" di nav bawah tidak punya konteks event | Membuka peta event yang terakhir dibuka; jika belum ada, tampilkan pilihan event dulu (Q8) |
| Contoh tab Detail Event hanya Info, Jadwal, Peta, sedangkan F02 juga memuat bagian Tiket dan Aksesibilitas | Ikuti F02; tiga tab di desain hanyalah contoh |
| Kategori pin di desain berjumlah 6, sedangkan data model awal 8 | Mengikuti desain (D17) |

Pertanyaan Q7 dan Q8 dan keputusan D17 tercatat di `docs/decisions.md`.
