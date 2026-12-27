-- Public feed posts with restricted writes and a public media bucket.
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete restrict,
  title text,
  content text,
  file_bucket text not null default 'post-media',
  file_path text,
  file_name text,
  file_kind text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  constraint posts_title_length check (title is null or char_length(title) <= 160),
  constraint posts_content_length check (content is null or char_length(content) <= 10000),
  constraint posts_content_or_file check (
    coalesce(char_length(btrim(content)), 0) > 0 or file_path is not null
  ),
  constraint posts_file_metadata check (
    (file_path is null and file_name is null and file_kind is null)
    or (
      file_path is not null
      and file_name is not null
      and file_kind in ('image', 'document')
      and file_bucket = 'post-media'
    )
  )
);

create index posts_published_created_at_idx
  on public.posts (created_at desc, id desc)
  where published;

alter table public.posts enable row level security;
revoke all on table public.posts from anon, authenticated;
grant select on table public.posts to anon, authenticated;
grant insert, delete on table public.posts to authenticated;

create policy "Anyone can read published posts"
  on public.posts for select
  to anon, authenticated
  using (published);

-- Database writes require a trusted Auth Admin API-set app_metadata claim.
create policy "Admins can publish posts"
  on public.posts for insert
  to authenticated
  with check (
    (select auth.uid()) = author_id
    and (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
  );

create policy "Admins can delete posts"
  on public.posts for delete
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-media',
  'post-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'text/plain', 'text/markdown']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can upload post media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
  );

create policy "Admins can delete post media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'post-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select auth.jwt() -> 'app_metadata' ->> 'is_admin') = 'true'
  );
