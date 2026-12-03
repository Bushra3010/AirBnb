-- Admin panel: a list of admins, admin-only writes on listings, and a
-- bucket for listing photos.
-- Admins live in their own table, not on profiles, because people can
-- update their own profile row and must never be able to make themselves admin.

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- No policies and no grants: only the SQL editor (or service role) adds admins.

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Listings: admins see hidden ones too, and can add, change and remove.
grant insert, update, delete on public.listings to authenticated;

create policy "admins: read all listings" on public.listings
  for select to authenticated using ((select public.is_admin()));
create policy "admins: add listings" on public.listings
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins: change listings" on public.listings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins: remove listings" on public.listings
  for delete to authenticated using ((select public.is_admin()));

-- Photos: public to view, only admins upload. 5 MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Storage needs a select rule to delete or overwrite a file, even in a
-- public bucket (public only covers downloads by URL).
create policy "admins: list listing photos" on storage.objects
  for select to authenticated using (bucket_id = 'listing-photos' and (select public.is_admin()));
create policy "admins: upload listing photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'listing-photos' and (select public.is_admin()));
create policy "admins: change listing photos" on storage.objects
  for update to authenticated using (bucket_id = 'listing-photos' and (select public.is_admin()));
create policy "admins: remove listing photos" on storage.objects
  for delete to authenticated using (bucket_id = 'listing-photos' and (select public.is_admin()));
