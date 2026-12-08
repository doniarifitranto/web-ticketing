# Keputusan dan Pertanyaan Terbuka

Aturan: keputusan di sini bersifat final sampai pemilik proyek mengubahnya. Jika agent perlu menyimpang, tanya dulu, lalu perbarui dokumen ini.

## Keputusan

| ID | Keputusan | Alasan |
|---|---|---|
| D01 | Stack: React (Vite) PWA, Supabase (Auth, PostgreSQL, RLS, Storage, Realtime, Edge Functions), Leaflet, Midtrans Snap sandbox | Dari PRD awal; satu platform backend cukup untuk MVP |
| D02 | Pustaka peta: Leaflet dengan CRS Simple, denah sebagai image overlay, pin berkoordinat relatif | Menjawab pertanyaan lama "Q2"; ringan dan cocok untuk denah gambar |
| D03 | F09 (Tiket Saya dan check-in) naik dari Should menjadi **Must** | Alur B berakhir di Tiket Saya; alur F, strategi demo, dan kriteria rilis memakai check-in |
| D04 | Kebutuhan tampilan inklusif dipisah: **dasar** (kontras AA, ikon+label, teks 200%, target sentuh) selalu aktif dan wajib; **F11** hanya panel pengaturan yang bisa diubah pengguna (Should) | Menghapus kontradiksi antara bagian lingkup MVP dan prioritas F11 |
| D05 | Libur 24 Des sampai 1 Jan tidak dijadwalkan. Fase 4 dipecah: 4a (18-23 Des: F06, F07, F09) dan 4b (2-3 Jan: sisa dan Should). Fase 5 mulai 4 Jan tanpa tumpang tindih | Menghilangkan tumpang tindih Fase 4 dan 5; libur dijadikan penyangga |
| D06 | Tujuan produk diringkas menjadi G1-G3. Pemeriksaan fungsi (pembayaran, bantuan, offline) pindah ke kriteria rilis | Tujuan harus berupa hasil bagi pengguna dan singkat |
| D07 | Tidak ada target performa formal di MVP; waktu muat dicatat manual saat uji | Kalimat "terbuka cepat" tidak bisa diuji; target performa ditunda sampai ada bukti kebutuhan |
| D08 | Dasbor EO di MVP hanya angka (event, status, tiket terjual, check-in), tanpa grafik | Menyelaraskan daftar layar dengan daftar "tidak termasuk MVP" |
| D09 | **Tidak ada pendaftaran EO.** Hanya pengunjung yang bisa daftar dan login. EO memakai akun khusus yang dibuat manual oleh tim (dashboard Supabase atau seed) dengan peran `eo`, masuk lewat halaman Masuk EO, dan hanya akun itu yang bisa membuka portal EO. Akun EO tidak dipakai membeli tiket | Menyederhanakan MVP dan menutup risiko orang mendaftar sendiri sebagai EO |
| D10 | Siklus hidup lanjutan di luar MVP: pembatalan event/tiket, refund, hapus akun, arsip otomatis, event berulang, tiket gratis | Dituliskan eksplisit agar agent tidak membangunnya |
| D11 | Nilai bawaan yang diusulkan (belum divalidasi pengguna): daftar kategori pin dan bantuan, kartu bicara bawaan, `accessibility_tags`, denah maks 5 MB, 1-5 tiket per pesanan, target sentuh 44x44 px, batas bantuan 3 per 10 menit | Agent butuh nilai konkret; ubah setelah wawancara Fase 1 |
| D12 | F02 (beranda, detail event, jadwal) dijadwalkan di Fase 3 | Di PRD sebelumnya F02 tidak masuk fase mana pun padahal alur A butuh |
| D13 | Wireframe v1 dikumpulkan 10 Des dan boleh direvisi sampai 16 Des berdasarkan temuan wawancara; hanya layar yang belum dibangun yang disesuaikan | Mengurangi kontradiksi antara prinsip "putuskan berdasarkan temuan pengguna" dan jadwal |
| D14 | Cadangan pembayaran: mode `simulated` lewat `PAYMENT_MODE`, hanya untuk demo, ditandai jelas di UI | Dari mitigasi risiko Midtrans terlambat |
| D15 | Cadangan check-in: input `short_code` manual | Mengurangi risiko pemindaian kamera di iOS/HTTPS |
| D16 | **Push notification saat aplikasi tertutup termasuk di F10** (Web Push dengan VAPID, service worker, tabel `push_subscriptions`). Berlangganan per event tanpa login dan hanya setelah pengunjung menekan tombol. Di iOS push butuh PWA terpasang ke Layar Utama; banner dalam aplikasi menjadi cadangan | Permintaan pemilik proyek: pengumuman harus sampai walau aplikasi tertutup |

## Pertanyaan terbuka

Jika belum dijawab, pakai nilai bawaan dan catat penggunaannya di tabel keputusan.

| ID | Pertanyaan | Nilai bawaan |
|---|---|---|
| Q1 | Pustaka untuk membuat dan memindai QR? | Pilih pustaka yang aktif dirawat dan bekerja di Chrome/Safari mobile; catat pilihannya sebagai keputusan baru |
| Q2 | _(Selesai)_ Pustaka peta | Leaflet CRS Simple (D02) |
| Q3 | JavaScript atau TypeScript? | JavaScript |
| Q4 | _(Selesai)_ Push notification saat aplikasi tertutup | Ya, termasuk MVP (D16) |
| Q6 | Pustaka Web Push yang dipakai di Edge Function (lingkungan Deno)? | Pilih pustaka yang aktif dirawat dan mendukung VAPID; catat pilihannya sebagai keputusan baru |
| Q5 | Alat tunnel HTTPS untuk uji ponsel dan pemindaian kamera? | Cloudflare Tunnel atau ngrok, mana yang lebih mudah dipasang tim |

## Riwayat perubahan dari PRD sebelumnya

- Dipecah menjadi `docs/prd.md` (ringkas), `docs/spec/`, `docs/data-model.md`, `docs/tech-stack.md`, `docs/screens.md`, `docs/tasks.md`, dan `AGENTS.md`.
- Ditambahkan: bagian "Kondisi saat ini" (perlu diisi manusia), larangan eksplisit di lingkup, entitas `sessions` dan `ticket_types`, `short_code` tiket, aturan akses per peran.
- Direvisi 8 Des: pendaftaran EO dihapus (D09); F03 hanya mengatur daftar/login pengunjung dan login EO dengan akun khusus.
- Direvisi 8 Des: push notification saat aplikasi tertutup dimasukkan ke F10 (D16, Q4 selesai).
- Diselesaikan: ketidakkonsistenan Must/Should (D03, D04), tumpang tindih jadwal (D05), rujukan "Q2" yang menggantung (D02), perbedaan dasbor (D08), kriteria F04 yang tidak bisa diuji, F02 yang belum dijadwalkan (D12).
