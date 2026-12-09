-- Hak akses tabel (GRANT) untuk peran anon dan authenticated.
-- PostgreSQL memeriksa GRANT sebelum Row Level Security (RLS);
-- pembatasan baris tetap dijaga oleh kebijakan RLS di masing-masing tabel.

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
