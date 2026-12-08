# F06 Pemesanan tiket (Midtrans sandbox) [Must]

Pengguna: pengunjung (login saat checkout). Alur: B. Layar: Pilih Tiket dan Checkout, Status Pembayaran. Data: `ticket_types`, `orders`, `tickets`. Edge Function: `create-transaction`, `payment-notification`, `simulate-payment` (lihat `docs/tech-stack.md`).

## Perilaku
- Hanya akun berperan `pengunjung` yang bisa memesan; akun EO tidak.
- Pengunjung memilih satu tipe tiket dan jumlah (1 sampai 5), lalu menekan Pesan. Jika belum login, diarahkan ke F03 lalu kembali.
- Checkout menampilkan ringkasan (event, tipe, jumlah, total) sebagai teks.
- `create-transaction` memeriksa kuota, menghitung total **di server**, membuat pesanan `menunggu`, dan mengembalikan token Snap. Pengunjung membayar lewat Midtrans Snap (sandbox).
- `payment-notification` memverifikasi signature Midtrans, mengubah status pesanan (`dibayar`, `gagal`, `kedaluwarsa`), dan saat `dibayar` membuat tiket sebanyak `quantity` dengan `qr_token` dan `short_code`.
- Halaman Status Pembayaran menampilkan status sebagai **teks dan ikon** (menunggu, berhasil, gagal, kedaluwarsa), bukan hanya warna. Saat berhasil, ada tombol ke Tiket Saya (F09).
- **Cadangan:** jika `PAYMENT_MODE=simulated`, pembayaran disimulasikan lewat `simulate-payment`. Mode ini tidak boleh aktif di luar demo dan harus tampil jelas sebagai "mode simulasi" di UI.

## Di luar lingkup
Tiket gratis, pembayaran sungguhan, refund, kode promo, beberapa tipe tiket dalam satu pesanan.

## Selesai jika
- [ ] Alur pilih tiket, login, bayar di sandbox, status berhasil, tiket dengan QR berjalan dari awal sampai akhir.
- [ ] Total dihitung server; mengubah harga atau jumlah di klien tidak memengaruhi tagihan.
- [ ] Pesanan melebihi kuota ditolak dengan pesan teks jelas.
- [ ] Notifikasi dengan signature salah ditolak dan tidak mengubah status.
- [ ] `MIDTRANS_SERVER_KEY` tidak ada di bundel frontend maupun repo.
- [ ] Status pembayaran bisa dibedakan di simulator buta warna.
