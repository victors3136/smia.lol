drop policy if exists "Admins can delete post media" on storage.objects;

create policy "Admins can delete post media"
	on storage.objects for delete
	to authenticated
	using (
		bucket_id = 'post-media'
		and (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
	);
