-- Perbaikan kebijakan RLS tabel events agar INSERT ... RETURNING pada event draf
-- tidak gagal karena is_event_owner(id) belum melihat baris yang sedang di-INSERT.

drop policy if exists "events_select_published" on public.events;
create policy "events_select_published"
  on public.events for select
  to anon, authenticated
  using (status = 'terbit' or (owner_id = auth.uid() and public.is_eo()));

drop policy if exists "events_update_eo_owner" on public.events;
create policy "events_update_eo_owner"
  on public.events for update
  to authenticated
  using (owner_id = auth.uid() and public.is_eo())
  with check (owner_id = auth.uid() and public.is_eo());

drop policy if exists "events_delete_eo_owner" on public.events;
create policy "events_delete_eo_owner"
  on public.events for delete
  to authenticated
  using (owner_id = auth.uid() and public.is_eo());
