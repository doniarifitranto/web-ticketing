-- Data contoh (seed) untuk tugas T02:
-- 1. Dua akun EO khusus (role = 'eo') + satu akun pengunjung contoh
-- 2. Event contoh "Festival Kota Lama 2027" beserta tipe tiket, booth, pin peta, jadwal, dan pengumuman.
-- Jalankan file ini di SQL Editor Supabase setelah migrasi 202612090001_initial_schema.sql.

do $$
declare
  v_eo1_id uuid := '11111111-1111-4111-8111-111111111111';
  v_eo2_id uuid := '22222222-2222-4222-8222-222222222222';
  v_visitor_id uuid := '33333333-3333-4333-8333-333333333333';

  v_event_id uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_tt_reguler_id uuid := 'dddddddd-dddd-4ddd-8ddd-ddddddddddd1';
  v_tt_pendamping_id uuid := 'dddddddd-dddd-4ddd-8ddd-ddddddddddd2';
  v_booth1_id uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
  v_booth2_id uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
  v_pin_panggung uuid := 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1';
  v_pin_toilet uuid := 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2';
  v_pin_pintu uuid := 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3';
  v_pin_booth1 uuid := 'cccccccc-cccc-4ccc-8ccc-ccccccccccc4';
  v_pin_medis uuid := 'cccccccc-cccc-4ccc-8ccc-ccccccccccc5';
  v_pin_info uuid := 'cccccccc-cccc-4ccc-8ccc-ccccccccccc6';
  v_session1_id uuid := 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1';
  v_session2_id uuid := 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2';
  v_announcement1_id uuid := 'ffffffff-ffff-4fff-8fff-fffffffffff1';
begin
  -- 1. Akun Auth (password demo diatur saat seed; ganti lewat Supabase Dashboard jika perlu)
  -- Catatan: kolom token wajib '' (bukan NULL) agar GoTrue/Supabase Auth tidak error "Database error querying schema"
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  values
    (
      v_eo1_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'eo1@temanevent.id', extensions.crypt('TemanEvent2027!', extensions.gen_salt('bf')),
      now(), '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Panitia Kota Lama"}'::jsonb, now(), now()
    ),
    (
      v_eo2_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'eo2@temanevent.id', extensions.crypt('TemanEvent2027!', extensions.gen_salt('bf')),
      now(), '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Koordinator Lapangan EO"}'::jsonb, now(), now()
    ),
    (
      v_visitor_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'pengunjung@temanevent.id', extensions.crypt('TemanEvent2027!', extensions.gen_salt('bf')),
      now(), '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Sari Pengunjung"}'::jsonb, now(), now()
    )
  on conflict (id) do update set
    confirmation_token = coalesce(auth.users.confirmation_token, ''),
    recovery_token = coalesce(auth.users.recovery_token, ''),
    email_change_token_new = coalesce(auth.users.email_change_token_new, ''),
    email_change = coalesce(auth.users.email_change, '');

  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values
    (v_eo1_id, v_eo1_id, 'eo1@temanevent.id', jsonb_build_object('sub', v_eo1_id::text, 'email', 'eo1@temanevent.id'), 'email', now(), now(), now()),
    (v_eo2_id, v_eo2_id, 'eo2@temanevent.id', jsonb_build_object('sub', v_eo2_id::text, 'email', 'eo2@temanevent.id'), 'email', now(), now(), now()),
    (v_visitor_id, v_visitor_id, 'pengunjung@temanevent.id', jsonb_build_object('sub', v_visitor_id::text, 'email', 'pengunjung@temanevent.id'), 'email', now(), now(), now())
  on conflict do nothing;

  -- Pastikan dua akun EO memiliki baris profil dan peran 'eo'
  insert into public.profiles (id, full_name, role)
  values
    (v_eo1_id, 'Panitia Kota Lama', 'eo'),
    (v_eo2_id, 'Koordinator Lapangan EO', 'eo'),
    (v_visitor_id, 'Sari Pengunjung', 'pengunjung')
  on conflict (id) do update set
    full_name = excluded.full_name,
    role = excluded.role;

  -- 2. Event contoh (awal dalam status 'draf' agar bisa menambah tipe tiket dulu, lalu diterbitkan)
  insert into public.events (
    id, owner_id, title, description, start_at, end_at,
    venue_name, venue_address, capacity, status, accessibility_tags,
    map_width, map_height
  )
  values (
    v_event_id,
    v_eo1_id,
    'Festival Kota Lama 2027',
    'Festival seni, musik, dan kuliner inklusif dengan juru bahasa isyarat di panggung utama, denah aksesibel, dan pos bantuan di setiap zona.',
    '2027-01-14T09:00:00+07:00',
    '2027-01-14T21:00:00+07:00',
    'Taman Sri Gunting, Kota Lama',
    'Jl. Letjen Suprapto No. 32, Semarang',
    500,
    'draf',
    array['juru_bahasa_isyarat', 'teks_langsung', 'denah_aksesibel', 'pendamping_tersedia']::public.accessibility_tag[],
    1200,
    800
  )
  on conflict (id) do nothing;

  -- 3. Tipe tiket (wajib ada sebelum event berstatus 'terbit')
  if not exists (select 1 from public.ticket_types where event_id = v_event_id) then
    insert into public.ticket_types (id, event_id, name, price_idr, quota)
    values
      (v_tt_reguler_id, v_event_id, 'Reguler', 50000, 350),
      (v_tt_pendamping_id, v_event_id, 'Pendamping / Akses Prioritas', 25000, 150);
  end if;

  -- Terbitkan event setelah tipe tiket tersedia
  update public.events set status = 'terbit' where id = v_event_id;

  -- 4. Booth
  insert into public.booths (id, event_id, name, description)
  values
    (v_booth1_id, v_event_id, 'Booth Karya Teman Tuli', 'Kerajinan tangan, ilustrasi, dan kopi racikan komunitas teman tuli.'),
    (v_booth2_id, v_event_id, 'Booth Kuliner Nusantara', 'Aneka jajanan pasar dan minuman segar dengan daftar menu bergambar.')
  on conflict (id) do nothing;

  -- 5. Pin Peta (koordinat relatif 0..1)
  insert into public.map_pins (id, event_id, booth_id, name, category, description, x, y)
  values
    (v_pin_panggung, v_event_id, null, 'Panggung Utama', 'panggung', 'Dilengkapi layar teks langsung dan juru bahasa isyarat di sisi kanan.', 0.50, 0.25),
    (v_pin_toilet, v_event_id, null, 'Toilet B (Aksesibel)', 'toilet', 'Sisi timur panggung, memiliki jalur landai dan pegangan tangan.', 0.78, 0.42),
    (v_pin_pintu, v_event_id, null, 'Pintu Masuk Utama', 'pintu_masuk', 'Area check-in QR dan penukaran gelang acara.', 0.50, 0.88),
    (v_pin_booth1, v_event_id, v_booth1_id, 'Booth Karya Teman Tuli', 'booth', 'Tersedia kartu menu visual dan papan tulis kecil untuk transaksi.', 0.24, 0.48),
    (v_pin_medis, v_event_id, null, 'Pos Medis (Pin M2)', 'pertolongan_pertama', 'Dekat Panggung Utama, tersedia petugas P3K dan area istirahat tenang.', 0.30, 0.26),
    (v_pin_info, v_event_id, null, 'Pos Informasi & Bantuan', 'lainnya', 'Titik temu pendamping dan peminjaman alat bantu visual.', 0.65, 0.72)
  on conflict (id) do nothing;

  -- 6. Jadwal Sesi
  if not exists (select 1 from public.sessions where event_id = v_event_id) then
    insert into public.sessions (id, event_id, title, description, start_at, end_at, location_pin_id)
    values
      (
        v_session1_id,
        v_event_id,
        'Pembukaan & Musik Visual',
        'Sambutan panitia dengan juru bahasa isyarat serta pertunjukan musik visual.',
        '2027-01-14T10:00:00+07:00',
        '2027-01-14T11:30:00+07:00',
        v_pin_panggung
      ),
      (
        v_session2_id,
        v_event_id,
        'Lokakarya Bahasa Isyarat Dasar',
        'Sesi interaktif belajar sapaan dasar Bahasa Isyarat Indonesia (BISINDO).',
        '2027-01-14T13:30:00+07:00',
        '2027-01-14T15:00:00+07:00',
        v_pin_info
      );
  end if;

  -- 7. Pengumuman awal
  if not exists (select 1 from public.announcements where event_id = v_event_id) then
    insert into public.announcements (id, event_id, author_id, title, body)
    values (
      v_announcement1_id,
      v_event_id,
      v_eo1_id,
      'Selamat datang di Festival Kota Lama 2027',
      'Gunakan tab Peta untuk menemukan toilet dan pos medis, atau tekan tombol Bantuan kapan saja.'
    );
  end if;
end $$;
