# Data Model

Dokumen ini mendefinisikan entitas, kolom, dan aturan akses. Ini bukan skema SQL: tulis migrasi sesuai dokumen ini. Database: PostgreSQL di Supabase. Nama tabel dan kolom memakai Bahasa Inggris `snake_case`.

## Enum

| Enum | Nilai |
|---|---|
| `user_role` | `pengunjung`, `eo` |
| `event_status` | `draf`, `terbit` |
| `pin_category` | `pintu_masuk`, `toilet`, `panggung`, `booth`, `makanan_minuman`, `ibadah`, `pertolongan_pertama`, `lainnya` |
| `help_category` | `tersesat`, `butuh_bantuan_umum`, `medis`, `keamanan`, `lainnya` |
| `help_status` | `terkirim`, `diterima`, `selesai` |
| `order_status` | `menunggu`, `dibayar`, `gagal`, `kedaluwarsa` |
| `payment_mode` | `midtrans_sandbox`, `simulasi` |
| `accessibility_tag` | `juru_bahasa_isyarat`, `teks_langsung`, `denah_aksesibel`, `pendamping_tersedia` |

Nilai bawaan enum di atas adalah usulan (lihat D11 di `decisions.md`). Setiap `pin_category` dan `help_status` wajib punya ikon berbentuk berbeda dan label teks di UI.

## Tabel

### profiles
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | Sama dengan id pengguna Supabase Auth |
| full_name | text | Wajib |
| role | user_role | Bawaan `pengunjung`. Nilai `eo` hanya diberikan manual oleh tim; klien tidak boleh mengubah kolom ini |
| created_at | timestamptz | |

### events
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| owner_id | uuid | Mengacu ke `profiles.id` (EO pemilik) |
| title | text | Wajib |
| description | text | |
| start_at, end_at | timestamptz | `end_at` setelah `start_at` |
| venue_name, venue_address | text | |
| capacity | int | Lebih dari 0 |
| status | event_status | Bawaan `draf` |
| accessibility_tags | accessibility_tag[] | Penanda aksesibilitas yang dipilih EO |
| map_image_path | text, null | Path denah di Supabase Storage |
| map_width, map_height | int, null | Piksel gambar denah (dibutuhkan Leaflet CRS Simple) |
| created_at, updated_at | timestamptz | |

### sessions (jadwal)
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | Mengacu ke `events.id` |
| title | text | Wajib |
| description | text | |
| start_at, end_at | timestamptz | |
| location_pin_id | uuid, null | Mengacu ke `map_pins.id` |

### booths
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | |
| name | text | Wajib |
| description | text | |

### map_pins
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | |
| booth_id | uuid, null | Pin booth boleh terhubung ke booth |
| name | text | Wajib |
| category | pin_category | Wajib |
| description | text | |
| x, y | float | Koordinat relatif 0 sampai 1 terhadap lebar dan tinggi denah |

### ticket_types
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | |
| name | text | Wajib |
| price_idr | int | Lebih dari 0 (tiket gratis di luar lingkup) |
| quota | int | Lebih dari 0 |

### orders
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| user_id | uuid | Mengacu ke `profiles.id` |
| event_id | uuid | |
| ticket_type_id | uuid | Satu tipe tiket per pesanan |
| quantity | int | 1 sampai 5 |
| total_idr | int | Dihitung di server, bukan dari klien |
| status | order_status | Bawaan `menunggu` |
| payment_mode | payment_mode | |
| midtrans_order_id | text, unik | |
| created_at, paid_at | timestamptz | `paid_at` null sampai dibayar |

### tickets
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| order_id | uuid | |
| event_id, user_id, ticket_type_id | uuid | |
| qr_token | text, unik | Acak, minimal 128 bit, tidak bisa ditebak. Ini isi QR |
| short_code | text, unik | 8 karakter alfanumerik tanpa karakter ambigu (tanpa 0/O, 1/I/L). Untuk input manual |
| checked_in_at | timestamptz, null | Null berarti belum dipakai |
| checked_in_by | uuid, null | EO yang memindai |

Tiket dibuat hanya setelah pesanan berstatus `dibayar`, sebanyak `quantity`.

### help_requests
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | |
| device_id | text | UUID acak yang dibuat klien dan disimpan di perangkat. Hanya pembatas frekuensi, bukan identitas |
| category | help_category | Wajib |
| location_pin_id | uuid, null | Pin terdekat yang dipilih pengunjung |
| x, y | float, null | Titik di denah (opsional, 0 sampai 1) |
| status | help_status | Bawaan `terkirim` |
| is_spam | boolean | Bawaan false; ditandai EO |
| handled_by | uuid, null | EO yang terakhir mengubah status |
| created_at, updated_at | timestamptz | |

Permintaan bantuan tidak menyimpan teks bebas atau data pribadi.

### announcements
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | |
| author_id | uuid | EO |
| title | text | Wajib |
| body | text | Wajib |
| created_at | timestamptz | |

### push_subscriptions
| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid | |
| event_id | uuid | Event yang dilanggani |
| endpoint | text | Alamat push service dari browser |
| p256dh, auth | text | Kunci langganan dari browser |
| device_id | text | Sama dengan `help_requests.device_id`; menghindari langganan ganda per perangkat per event |
| user_id | uuid, null | Terisi jika pengunjung sedang login (opsional) |
| created_at | timestamptz | |

Pasangan `endpoint` dan `event_id` unik. Langganan tidak berisi nama atau email.

## Matriks akses

Semua tabel memakai Row Level Security. "Pemilik" berarti EO dengan `events.owner_id` sama dengan id pengguna.

| Tabel | Tanpa login | Pengunjung (login) | EO pemilik event |
|---|---|---|---|
| profiles | tidak ada | baca milik sendiri; ubah milik sendiri kecuali `role` | baca milik sendiri; ubah milik sendiri kecuali `role` |
| events | baca yang `terbit` | sama | baca, buat, ubah, hapus milik sendiri (termasuk `draf`) |
| sessions, booths, map_pins, ticket_types | baca jika event `terbit` | sama | CRUD untuk event miliknya |
| announcements | baca jika event `terbit` | sama | buat (lewat `send-announcement`) dan baca untuk event miliknya |
| push_subscriptions | buat dan hapus langganan milik perangkat sendiri; tidak ada baca | sama | tidak ada akses langsung (hanya dibaca Edge Function `send-announcement`) |
| orders | tidak ada | baca milik sendiri; dibuat lewat Edge Function | baca pesanan event miliknya |
| tickets | tidak ada | baca milik sendiri | baca tiket event miliknya; ubah `checked_in_at` hanya lewat proses check-in |
| help_requests | buat (dibatasi frekuensi); baca status permintaannya sendiri | sama | baca semua untuk event miliknya; ubah `status` dan `is_spam` |

Catatan implementasi:
- Pengunjung tanpa login membaca status permintaannya lewat `id` permintaan dan `device_id`, misalnya lewat fungsi database atau Edge Function yang memeriksa keduanya. Jangan membuka baca publik ke seluruh tabel `help_requests`.
- Pembuatan pesanan dan perubahan status pembayaran hanya lewat Edge Function. Klien tidak pernah menulis ke `orders.status` atau membuat `tickets`.
- Peran `eo` dibaca dari tabel `profiles` di sisi server, bukan dari data yang dikirim klien.
- Pendaftaran pengguna baru **selalu** membuat `profiles` berperan `pengunjung` dan mengabaikan metadata pendaftaran apa pun dari klien. Tidak ada jalur aplikasi untuk menjadi `eo`; akun EO dibuat dan diberi peran manual oleh tim.
- Hanya peran `pengunjung` yang boleh membuat pesanan lewat `create-transaction`.
- Bucket Storage denah: baca publik; unggah, ganti, dan hapus hanya EO pemilik event.

## Aturan bisnis

1. **Kuota:** jumlah tiket terjual untuk satu `ticket_types` tidak boleh melebihi `quota`. Periksa saat membuat pesanan. Jumlah seluruh kuota tipe tiket satu event tidak boleh melebihi `capacity` (dicek saat EO menyimpan).
2. **Event `draf`** tidak tampil ke publik. Event hanya bisa `terbit` jika punya minimal satu tipe tiket.
3. **Batas frekuensi bantuan:** maksimal 3 permintaan per 10 menit per `device_id` per event. Permintaan ke-4 ditolak dengan pesan teks yang jelas.
4. **Check-in:** pemindaian pertama tiket valid mengisi `checked_in_at` secara atomik (dua pemindaian bersamaan tidak boleh sama-sama dianggap valid). Pemindaian berikutnya mengembalikan "sudah dipakai". Tiket milik event lain atau token tidak dikenal mengembalikan "tidak valid".
5. **Push:** `send-announcement` mengirim ke langganan event tersebut saja dan menghapus langganan yang dinyatakan kedaluwarsa oleh push service.
6. **Realtime:** perubahan `help_requests` dikirim ke EO pemilik event dan ke pengunjung pembuatnya; `announcements` baru dikirim ke pengunjung yang membuka event tersebut.

## Privasi

Data yang boleh dikumpulkan: nama dan email akun, pesanan dan tiket, lokasi pada permintaan bantuan, serta data langganan push (endpoint dan kunci langganan dari browser). Jangan menambah data pribadi lain tanpa memperbarui dokumen ini dan `docs/decisions.md`.
