# Daftar Tugas

Satu tugas per sesi kerja. Kerjakan berurutan; tiap tugas menyebut spec dan dependensinya. Centang hanya jika semua butir "Selesai jika" di spec terpenuhi dan ada buktinya. Jadwal ada di `docs/prd.md` bagian 12.

## Fase 3: MVP awal (11-17 Des)

- [x] **T01 Scaffolding.** Repo, React (Vite) PWA dengan app shell, proyek Supabase, variabel lingkungan, struktur folder. Isi bagian "Perintah proyek" di `AGENTS.md`. Baca: `tech-stack.md`.
- [x] **T02 Skema database dan RLS.** Semua tabel, enum, aturan akses, bucket Storage, dan data contoh (seed), termasuk dua akun EO khusus yang dibuat manual. Baca: `data-model.md`. Dependensi: T01.
- [x] **T03 F03 Daftar/login pengunjung dan login EO.** Tidak ada pendaftaran EO. Dependensi: T02 (termasuk akun EO seed).
- [x] **T04 F04 CRUD event, sesi, booth, tipe tiket, dasbor sederhana.** Dependensi: T03.
- [x] **T05 F05 Editor peta.** Dependensi: T04.
- [x] **T06 F01 Peta interaktif (pengunjung).** Dependensi: T05 (atau seed pin).
- [x] **T07 F02 Beranda, detail event, jadwal.** Dependensi: T04.
- [x] **T08 F08 Kartu bicara.** Dependensi: T01. Bisa dikerjakan paralel.
- [x] **T09 Persiapan Midtrans.** Akun sandbox, kunci, kerangka Edge Function `create-transaction`, `payment-notification`, dan mode simulasi. Baca: `tech-stack.md`, `spec/F06`. Harus siap sebelum 18 Des.

Demo 17 Des: EO membuat event dan pin; pengunjung tanpa login melihat peta dan detail event; kartu bicara jalan offline.

## Fase 4a: Tiket dan bantuan (18-23 Des)

- [ ] **T10 F06 Pemesanan tiket.** Dependensi: T03, T04, T09.
- [ ] **T11 F07 Tombol bantuan dan Pusat Bantuan.** Dependensi: T05, T06.
- [ ] **T12 F09 Tiket Saya dan check-in.** Dependensi: T10.

Target: alur A sampai F berjalan end-to-end.

## Fase 4b: Sisa dan Should (2-3 Jan)

- [ ] **T13 F10 Siaran pengumuman dan push notification.** (Should) Termasuk kunci VAPID, service worker push, tabel `push_subscriptions`, dan Edge Function `send-announcement`. Siapkan kunci VAPID dan putuskan pustaka (Q6) di Fase 3 agar tidak menghambat. Dependensi: T01, T04.
- [ ] **T14 F11 Pengaturan tampilan.** (Should)
- [ ] **T15 Rapikan aksesibilitas.** Periksa seluruh layar dengan Emulate vision deficiencies, Lighthouse, dan axe; teks 200%; navigasi keyboard.

## Fase 5: Uji dan perbaikan (4-7 Jan)

- [ ] **T16 Uji menyeluruh.** Skenario pengunjung dan EO (alur A sampai F), offline, lintas perangkat dan browser, keamanan dan akses peran. Dokumentasikan bukti sesuai `docs/prd.md` bagian 14.
- [ ] **T17 Data contoh dan perbaikan bug kritis.** Siapkan event demo lengkap untuk Demo Day.

## Dikerjakan manusia (bukan tugas agent)
Riset dan wawancara (Fase 1), wireframe (Fase 2), mengisi bagian 3 PRD, uji usability, pitch deck, skrip demo, dan latihan (Fase 6).
