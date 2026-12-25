insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos-cartes', 'photos-cartes', true, 3145728, array['image/jpeg'])
on conflict (id) do nothing;
drop policy if exists "photos cartes lecture" on storage.objects;
drop policy if exists "photos cartes ajout" on storage.objects;
drop policy if exists "photos cartes retrait" on storage.objects;
create policy "photos cartes lecture" on storage.objects for select to authenticated
  using (bucket_id = 'photos-cartes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos cartes ajout" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos-cartes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos cartes retrait" on storage.objects for delete to authenticated
  using (bucket_id = 'photos-cartes' and (storage.foldername(name))[1] = auth.uid()::text);
