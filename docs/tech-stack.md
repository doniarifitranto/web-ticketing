# Tech Stack

## Pilihan teknologi

| Lapisan | Pilihan |
|---|---|
| Frontend | React dengan Vite, sebagai PWA (service worker, manifest) |
| Backend | Supabase: Auth, API otomatis di atas PostgreSQL, Row Level Security, Edge Functions |
| Database dan file | PostgreSQL (Supabase); gambar denah di Supabase Storage |
| Peta | Leaflet dengan CRS Simple. Gambar denah ditampilkan sebagai image overlay; pin memakai koordinat relatif (D02) |
| Pembayaran | Midtrans Snap, mode sandbox. Transaksi dan notifikasi lewat Edge Function |
| Realtime | Supabase Realtime untuk status bantuan dan banner pengumuman saat aplikasi terbuka |
| Push notification | Web Push (Push API, Notification API) dengan kunci VAPID. Service worker menerima push dan menampilkan notifikasi; Edge Function `send-announcement` mengirimnya. Pustaka: Q6 |
| QR | Pustaka untuk membuat dan memindai QR (pilihan pustaka: Q1) |
| Bahasa kode | Lihat Q3 di `decisions.md` |

## Edge Function

| Fungsi | Tugas |
|---|---|
| `create-transaction` | Menerima pilihan tiket dari pengunjung login, memeriksa kuota, menghitung total di server, membuat pesanan `menunggu`, meminta token Snap ke Midtrans. Jika `PAYMENT_MODE=simulated`, melewati Midtrans |
| `payment-notification` | Menerima notifikasi Midtrans, memverifikasi signature, mengubah status pesanan, dan membuat tiket saat `dibayar` |
| `send-announcement` | Hanya untuk EO pemilik event: menyimpan pengumuman, lalu mengirim push ke semua `push_subscriptions` event tersebut. Menghapus langganan yang kedaluwarsa (respons 404 atau 410 dari push service) |
| `simulate-payment` | Hanya aktif jika `PAYMENT_MODE=simulated`. Menandai pesanan `dibayar` untuk cadangan demo |

## Variabel lingkungan (hanya nama, jangan commit nilainya)

| Nama | Lokasi | Catatan |
|---|---|---|
| `VITE_SUPABASE_URL` | Frontend | Publik |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Publik; keamanan bergantung pada RLS |
| `MIDTRANS_SERVER_KEY` | Secret Edge Function | Tidak boleh ada di frontend atau repo |
| `MIDTRANS_CLIENT_KEY` | Frontend | Publik (khusus Snap) |
| `VAPID_PUBLIC_KEY` | Frontend (`VITE_VAPID_PUBLIC_KEY`) | Publik |
| `VAPID_PRIVATE_KEY` | Secret Edge Function | Tidak boleh ada di frontend atau repo |
| `VAPID_SUBJECT` | Secret Edge Function | Alamat kontak (mailto atau URL) untuk identitas pengirim push |
| `PAYMENT_MODE` | Edge Function | `midtrans_sandbox` (bawaan) atau `simulated` |

## Strategi offline

| Yang di-cache | Cara |
|---|---|
| App shell (HTML, JS, CSS, ikon) | Precache service worker |
| Denah dan data pin event yang pernah dibuka | Cache saat pertama dibuka online |
| QR tiket (dan data tiketnya) | Simpan setelah Tiket Saya dibuka online |
| Kartu bicara | Simpan di penyimpanan perangkat; tidak butuh jaringan sama sekali |

Pembatasan: dukungan service worker dan getar di iOS Safari terbatas. Push di iOS hanya bekerja jika PWA dipasang ke Layar Utama (iOS/iPadOS 16.4 ke atas); pola getar pada notifikasi tidak didukung di iOS. Push di perangkat butuh HTTPS: localhost cukup untuk uji di komputer, ponsel butuh tunnel (Q5). Uji di perangkat nyata sejak Fase 3. Jika permintaan bantuan dikirim saat offline, tawarkan Kartu Bicara (jangan antre diam-diam).

## Lingkungan dan pengujian

- Berjalan di localhost. Untuk uji di ponsel dan pemindaian kamera (butuh HTTPS) gunakan tunnel sementara (Q5).
- Pengujian buta warna: Chrome DevTools, tab Rendering, "Emulate vision deficiencies" (protanopia, deuteranopia, tritanopia, achromatopsia).
- Pemeriksaan aksesibilitas otomatis: Lighthouse dan axe, sebagai pelengkap uji manual.
- Data contoh (seed): minimal satu event `terbit` dengan denah, 8 pin berbeda kategori, 2 tipe tiket, 3 sesi, dan dua akun EO khusus yang dibuat manual (satu untuk demo, satu untuk menguji bahwa EO tidak bisa mengakses data EO lain). Kata sandi tidak ditulis di repo.

## Konvensi
- Satu komponen satu tanggung jawab; komponen UI bersama (tombol, kartu, ikon kategori, banner) dipakai ulang, jangan disalin.
- Ikon kategori pin dan status didefinisikan di satu tempat sehingga bentuknya konsisten di peta, daftar, legenda, dan portal EO.
- Setiap fitur diuji sesuai butir "Selesai jika" di spec-nya.
