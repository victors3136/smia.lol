-- Storage only deletes objects the caller can also select.
create policy "Admins can read post media"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'post-media'
    and (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
  );
