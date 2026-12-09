-- Migrasi awal T02: Skema database, enum, trigger aturan bisnis, RLS, fungsi RPC, dan Storage.
-- Referensi: docs/data-model.md

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. ENUM
-- ============================================================================

create type public.user_role as enum ('pengunjung', 'eo');

create type public.event_status as enum ('draf', 'terbit');

create type public.pin_category as enum (
  'pintu_masuk',
  'toilet',
  'panggung',
  'booth',
  'makanan_minuman',
  'ibadah',
  'pertolongan_pertama',
  'lainnya'
);

create type public.help_category as enum (
  'tersesat',
  'butuh_bantuan_umum',
  'medis',
  'keamanan',
  'lainnya'
);

create type public.help_status as enum ('terkirim', 'diterima', 'selesai');

create type public.order_status as enum ('menunggu', 'dibayar', 'gagal', 'kedaluwarsa');

create type public.payment_mode as enum ('midtrans_sandbox', 'simulasi');

create type public.accessibility_tag as enum (
  'juru_bahasa_isyarat',
  'teks_langsung',
  'denah_aksesibel',
  'pendamping_tersedia'
);

-- ============================================================================
-- 2. TABEL
-- ============================================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.user_role not null default 'pengunjung',
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  start_at timestamptz not null,
  end_at timestamptz not null,
  venue_name text not null default '',
  venue_address text not null default '',
  capacity int not null check (capacity > 0),
  status public.event_status not null default 'draf',
  accessibility_tags public.accessibility_tag[] not null default '{}',
  map_image_path text,
  map_width int check (map_width is null or map_width > 0),
  map_height int check (map_height is null or map_height > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_end_after_start check (end_at > start_at)
);

create table public.booths (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  description text not null default ''
);

create table public.map_pins (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  booth_id uuid references public.booths(id) on delete set null,
  name text not null,
  category public.pin_category not null,
  description text not null default '',
  x double precision not null check (x >= 0 and x <= 1),
  y double precision not null check (y >= 0 and y <= 1)
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  title text not null,
  description text not null default '',
  start_at timestamptz not null,
  end_at timestamptz not null,
  location_pin_id uuid references public.map_pins(id) on delete set null,
  constraint sessions_end_after_start check (end_at > start_at)
);

create table public.ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  price_idr int not null check (price_idr > 0),
  quota int not null check (quota > 0)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  ticket_type_id uuid not null references public.ticket_types(id) on delete restrict,
  quantity int not null check (quantity between 1 and 5),
  total_idr int not null check (total_idr > 0),
  status public.order_status not null default 'menunggu',
  payment_mode public.payment_mode not null,
  midtrans_order_id text not null unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  ticket_type_id uuid not null references public.ticket_types(id) on delete restrict,
  qr_token text not null unique,
  short_code text not null unique,
  checked_in_at timestamptz,
  checked_in_by uuid references public.profiles(id) on delete set null
);

create table public.help_requests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  device_id text not null,
  category public.help_category not null,
  location_pin_id uuid references public.map_pins(id) on delete set null,
  x double precision check (x is null or (x >= 0 and x <= 1)),
  y double precision check (y is null or (y >= 0 and y <= 1)),
  status public.help_status not null default 'terkirim',
  is_spam boolean not null default false,
  handled_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  device_id text not null,
  user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint push_subscriptions_endpoint_event_unique unique (endpoint, event_id)
);

-- Indeks untuk kueri yang sering dipakai
create index idx_events_status on public.events(status);
create index idx_events_owner on public.events(owner_id);
create index idx_sessions_event on public.sessions(event_id, start_at);
create index idx_map_pins_event on public.map_pins(event_id);
create index idx_ticket_types_event on public.ticket_types(event_id);
create index idx_orders_user on public.orders(user_id, created_at desc);
create index idx_orders_event on public.orders(event_id);
create index idx_tickets_user on public.tickets(user_id);
create index idx_tickets_event on public.tickets(event_id);
create index idx_help_requests_rate_limit on public.help_requests(device_id, event_id, created_at desc);
create index idx_announcements_event on public.announcements(event_id, created_at desc);

-- ============================================================================
-- 3. FUNGSI PEMBANTU & TRIGGER ATURAN BISNIS
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger trg_help_requests_updated_at
  before update on public.help_requests
  for each row execute function public.set_updated_at();

-- Pendaftaran pengguna baru SELALU menjadi 'pengunjung' dan mengabaikan metadata peran dari klien
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'Pengunjung'), '@', 1)
  );

  insert into public.profiles (id, full_name, role)
  values (new.id, v_name, 'pengunjung')
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cegah klien mengubah kolom role di profiles
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    if coalesce(auth.role(), '') <> 'service_role' and current_user <> 'postgres' then
      raise exception 'Peran pengguna tidak boleh diubah dari klien.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- Fungsi cek peran di sisi server
create or replace function public.is_eo()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'eo'
  );
$$;

create or replace function public.is_event_owner(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.events e
    join public.profiles p on p.id = e.owner_id
    where e.id = p_event_id
      and e.owner_id = auth.uid()
      and p.role = 'eo'
  );
$$;

-- Aturan bisnis 2: Event hanya bisa 'terbit' jika memiliki minimal satu tipe tiket
create or replace function public.check_event_publishable()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'terbit' then
    if not exists (
      select 1 from public.ticket_types where event_id = new.id
    ) then
      raise exception 'Event hanya dapat diterbitkan jika memiliki minimal satu tipe tiket.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_events_check_publishable
  before insert or update of status on public.events
  for each row execute function public.check_event_publishable();

-- Aturan bisnis 1: Jumlah seluruh kuota tipe tiket satu event tidak boleh melebihi capacity event
create or replace function public.check_ticket_type_quota_sum()
returns trigger
language plpgsql
as $$
declare
  v_capacity int;
  v_other_sum int;
begin
  select capacity into v_capacity
  from public.events
  where id = new.event_id;

  if v_capacity is null then
    raise exception 'Event tidak ditemukan.';
  end if;

  select coalesce(sum(quota), 0) into v_other_sum
  from public.ticket_types
  where event_id = new.event_id
    and id is distinct from new.id;

  if (v_other_sum + new.quota) > v_capacity then
    raise exception 'Total kuota semua tipe tiket (%) melebihi kapasitas event (%).',
      (v_other_sum + new.quota), v_capacity;
  end if;

  return new;
end;
$$;

create trigger trg_ticket_types_check_quota
  before insert or update on public.ticket_types
  for each row execute function public.check_ticket_type_quota_sum();

-- Aturan bisnis 3: Maksimal 3 permintaan bantuan per 10 menit per device_id per event
create or replace function public.check_help_request_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent_count int;
begin
  select count(*) into v_recent_count
  from public.help_requests
  where device_id = new.device_id
    and event_id = new.event_id
    and created_at >= now() - interval '10 minutes';

  if v_recent_count >= 3 then
    raise exception 'Batas permintaan bantuan tercapai (maksimal 3 kali per 10 menit). Gunakan Kartu Bicara jika mendesak.';
  end if;

  return new;
end;
$$;

create trigger trg_help_requests_rate_limit
  before insert on public.help_requests
  for each row execute function public.check_help_request_rate_limit();

-- ============================================================================
-- 4. FUNGSI RPC AMAN (TANPA MEMBUKA TABEL PRIVAT KE PUBLIK)
-- ============================================================================

-- Pengunjung tanpa login membaca daftar/status permintaan bantuannya sendiri lewat event_id + device_id
create or replace function public.get_my_help_requests(
  p_event_id uuid,
  p_device_id text
)
returns table (
  id uuid,
  event_id uuid,
  category public.help_category,
  location_pin_id uuid,
  x double precision,
  y double precision,
  status public.help_status,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    hr.id,
    hr.event_id,
    hr.category,
    hr.location_pin_id,
    hr.x,
    hr.y,
    hr.status,
    hr.created_at,
    hr.updated_at
  from public.help_requests hr
  where hr.event_id = p_event_id
    and hr.device_id = p_device_id
  order by hr.created_at desc;
$$;

grant execute on function public.get_my_help_requests(uuid, text) to anon, authenticated;

-- Check-in tiket atomik oleh EO pemilik event (F09)
create or replace function public.check_in_ticket(
  p_event_id uuid,
  p_code text
)
returns table (
  result text,
  ticket_id uuid,
  short_code text,
  checked_in_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets%rowtype;
begin
  if not public.is_event_owner(p_event_id) then
    raise exception 'Akses ditolak: hanya EO pemilik event yang dapat melakukan check-in.';
  end if;

  update public.tickets t
  set
    checked_in_at = now(),
    checked_in_by = auth.uid()
  where t.event_id = p_event_id
    and (t.qr_token = p_code or upper(t.short_code) = upper(p_code))
    and t.checked_in_at is null
  returning * into v_ticket;

  if found then
    return query select 'valid'::text, v_ticket.id, v_ticket.short_code, v_ticket.checked_in_at;
    return;
  end if;

  select * into v_ticket
  from public.tickets t
  where t.event_id = p_event_id
    and (t.qr_token = p_code or upper(t.short_code) = upper(p_code))
  limit 1;

  if found then
    return query select 'sudah_dipakai'::text, v_ticket.id, v_ticket.short_code, v_ticket.checked_in_at;
    return;
  end if;

  return query select 'tidak_valid'::text, null::uuid, null::text, null::timestamptz;
end;
$$;

grant execute on function public.check_in_ticket(uuid, text) to authenticated;

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) DI SEMUA TABEL
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.booths enable row level security;
alter table public.map_pins enable row level security;
alter table public.sessions enable row level security;
alter table public.ticket_types enable row level security;
alter table public.orders enable row level security;
alter table public.tickets enable row level security;
alter table public.help_requests enable row level security;
alter table public.announcements enable row level security;
alter table public.push_subscriptions enable row level security;

-- profiles: baca & ubah milik sendiri (role dijaga oleh trigger)
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- events: publik baca yang terbit; EO baca/buat/ubah/hapus milik sendiri
create policy "events_select_published"
  on public.events for select
  to anon, authenticated
  using (status = 'terbit' or (owner_id = auth.uid() and public.is_eo()));

create policy "events_insert_eo"
  on public.events for insert
  to authenticated
  with check (owner_id = auth.uid() and public.is_eo());

create policy "events_update_eo_owner"
  on public.events for update
  to authenticated
  using (owner_id = auth.uid() and public.is_eo())
  with check (owner_id = auth.uid() and public.is_eo());

create policy "events_delete_eo_owner"
  on public.events for delete
  to authenticated
  using (owner_id = auth.uid() and public.is_eo());

-- booths: baca jika event terbit atau EO pemilik; CRUD untuk EO pemilik
create policy "booths_select_published_or_owner"
  on public.booths for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.status = 'terbit' or public.is_event_owner(e.id))
    )
  );

create policy "booths_write_eo_owner"
  on public.booths for all
  to authenticated
  using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

-- map_pins: baca jika event terbit atau EO pemilik; CRUD untuk EO pemilik
create policy "map_pins_select_published_or_owner"
  on public.map_pins for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.status = 'terbit' or public.is_event_owner(e.id))
    )
  );

create policy "map_pins_write_eo_owner"
  on public.map_pins for all
  to authenticated
  using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

-- sessions: baca jika event terbit atau EO pemilik; CRUD untuk EO pemilik
create policy "sessions_select_published_or_owner"
  on public.sessions for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.status = 'terbit' or public.is_event_owner(e.id))
    )
  );

create policy "sessions_write_eo_owner"
  on public.sessions for all
  to authenticated
  using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

-- ticket_types: baca jika event terbit atau EO pemilik; CRUD untuk EO pemilik
create policy "ticket_types_select_published_or_owner"
  on public.ticket_types for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.status = 'terbit' or public.is_event_owner(e.id))
    )
  );

create policy "ticket_types_write_eo_owner"
  on public.ticket_types for all
  to authenticated
  using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

-- orders: pengunjung baca milik sendiri; EO pemilik baca pesanan event miliknya; penulisan hanya lewat Edge Function (service_role)
create policy "orders_select_own_or_eo_owner"
  on public.orders for select
  to authenticated
  using (user_id = auth.uid() or public.is_event_owner(event_id));

-- tickets: pengunjung baca milik sendiri; EO pemilik baca tiket event miliknya; penulisan lewat Edge Function / RPC check-in
create policy "tickets_select_own_or_eo_owner"
  on public.tickets for select
  to authenticated
  using (user_id = auth.uid() or public.is_event_owner(event_id));

-- help_requests: siapa saja bisa buat untuk event terbit; EO pemilik bisa baca & ubah status/is_spam; publik baca via RPC get_my_help_requests
create policy "help_requests_insert_public"
  on public.help_requests for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.status = 'terbit'
    )
  );

create policy "help_requests_select_eo_owner"
  on public.help_requests for select
  to authenticated
  using (public.is_event_owner(event_id));

create policy "help_requests_update_eo_owner"
  on public.help_requests for update
  to authenticated
  using (public.is_event_owner(event_id))
  with check (public.is_event_owner(event_id));

-- announcements: baca jika event terbit atau EO pemilik; pembuatan lewat Edge Function send-announcement (atau service_role)
create policy "announcements_select_published_or_owner"
  on public.announcements for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and (e.status = 'terbit' or public.is_event_owner(e.id))
    )
  );

-- push_subscriptions: buat dan hapus langganan milik perangkat sendiri; tidak ada SELECT publik/EO
create policy "push_subscriptions_insert_public"
  on public.push_subscriptions for insert
  to anon, authenticated
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.status = 'terbit'
    )
  );

create policy "push_subscriptions_delete_public"
  on public.push_subscriptions for delete
  to anon, authenticated
  using (true);

-- ============================================================================
-- 6. SUPABASE STORAGE (BUCKET DENAH)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-maps',
  'event-maps',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "event_maps_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'event-maps');

create policy "event_maps_eo_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'event-maps'
    and public.is_eo()
    and public.is_event_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "event_maps_eo_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'event-maps'
    and public.is_eo()
    and public.is_event_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "event_maps_eo_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'event-maps'
    and public.is_eo()
    and public.is_event_owner(((storage.foldername(name))[1])::uuid)
  );

-- ============================================================================
-- 7. REALTIME
-- ============================================================================

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.help_requests;
    alter publication supabase_realtime add table public.announcements;
  end if;
exception
  when duplicate_object then null;
end $$;

-- ============================================================================
-- 8. HAK AKSES TABEL (GRANT) UNTUK ANON & AUTHENTICATED
-- ============================================================================

grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on
  public.events,
  public.booths,
  public.map_pins,
  public.sessions,
  public.ticket_types,
  public.announcements
to anon, authenticated;
grant insert, update, delete on
  public.events,
  public.booths,
  public.map_pins,
  public.sessions,
  public.ticket_types
to authenticated;
grant select on public.orders, public.tickets to authenticated;
grant insert on public.help_requests to anon, authenticated;
grant select, update on public.help_requests to authenticated;
grant insert, delete on public.push_subscriptions to anon, authenticated;
