-- Sarai: first schema. Listings and reviews are public to read.
-- Bookings and saved places belong to one user each (row level security).
-- Bookings are only written through the functions at the bottom, so the
-- price is computed by the database, never sent by the browser.

create extension if not exists btree_gist;

-- Profiles: one row per auth user, created by trigger.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Listings. Host is a name for now; a hosts table comes with host tools.
create table public.listings (
  id text primary key,
  title text not null,
  description text not null default '',
  place_type text not null check (place_type in ('Flat', 'Home', 'Villa', 'Room')),
  city text not null,
  area text not null,
  lat double precision not null,
  lng double precision not null,
  price_per_night integer not null check (price_per_night > 0), -- whole rupees
  cleaning_fee integer not null default 0 check (cleaning_fee >= 0),
  currency text not null default 'INR',
  rating numeric(3, 2) not null default 0,
  review_count integer not null default 0,
  top_rated boolean not null default false,
  max_guests integer not null check (max_guests > 0),
  bedrooms integer not null default 1,
  beds integer not null default 1,
  baths integer not null default 1,
  amenities text[] not null default '{}',
  photos text[] not null default '{}',
  host_name text not null,
  host_since integer not null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index listings_city_idx on public.listings (city) where published;
create index listings_price_idx on public.listings (price_per_night);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null references public.listings(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  stayed_month text not null,
  created_at timestamptz not null default now()
);
create index reviews_listing_idx on public.reviews (listing_id, created_at desc);
create index reviews_user_idx on public.reviews (user_id);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null references public.listings(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests > 0),
  total integer not null check (total > 0), -- whole rupees, fees and taxes included
  currency text not null default 'INR',
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stay_has_length check (check_out > check_in),
  -- two live bookings can never overlap on the same listing
  constraint no_double_booking exclude using gist (
    listing_id with =, daterange(check_in, check_out) with &&
  ) where (status = 'confirmed')
);
create index bookings_user_idx on public.bookings (user_id, check_in desc);
create index bookings_listing_idx on public.bookings (listing_id, check_in);

create table public.wishlist_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id text not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index wishlist_items_listing_idx on public.wishlist_items (listing_id);

-- Table access for the API roles. Rows are then narrowed by the policies below.
-- Explicit because new projects can be set to not grant this automatically.
grant usage on schema public to anon, authenticated;
grant select on public.listings, public.reviews to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.bookings to authenticated;
grant select, insert, delete on public.wishlist_items to authenticated;

-- Row level security
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.reviews enable row level security;
alter table public.bookings enable row level security;
alter table public.wishlist_items enable row level security;

create policy "own profile: read" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "own profile: update" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "published listings are public" on public.listings
  for select to anon, authenticated using (published);

create policy "reviews are public" on public.reviews
  for select to anon, authenticated using (true);

-- Bookings: read your own. No insert/update/delete policies: writes go
-- through create_booking and cancel_booking below.
create policy "own bookings: read" on public.bookings
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "own saved: read" on public.wishlist_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own saved: add" on public.wishlist_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own saved: remove" on public.wishlist_items
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Which dates are taken on a listing, without saying who took them.
create function public.booked_ranges(p_listing_id text)
returns table (check_in date, check_out date)
language sql stable security definer set search_path = '' as $$
  select b.check_in, b.check_out
  from public.bookings b
  where b.listing_id = p_listing_id
    and b.status = 'confirmed'
    and b.check_out >= current_date
$$;

-- Reserve: the database prices the stay and rejects overlaps.
create function public.create_booking(
  p_listing_id text, p_check_in date, p_check_out date, p_guests integer
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_listing public.listings;
  v_nights integer;
  v_total integer;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Log in to reserve.' using errcode = '28000';
  end if;
  select * into v_listing from public.listings where id = p_listing_id and published;
  if not found then
    raise exception 'This place is not available.' using errcode = 'P0002';
  end if;
  if p_check_in < current_date then
    raise exception 'Check-in cannot be in the past.' using errcode = '22023';
  end if;
  v_nights := p_check_out - p_check_in;
  if v_nights < 1 or v_nights > 60 then
    raise exception 'Stays are 1 to 60 nights.' using errcode = '22023';
  end if;
  if p_guests < 1 or p_guests > v_listing.max_guests then
    raise exception 'Too many guests for this place.' using errcode = '22023';
  end if;
  -- stay + cleaning, plus 12% taxes; must match lib/format.ts quote()
  v_total := v_listing.price_per_night * v_nights + v_listing.cleaning_fee;
  v_total := v_total + round(v_total * 0.12)::integer;

  insert into public.bookings (listing_id, user_id, check_in, check_out, guests, total, currency)
  values (p_listing_id, v_user, p_check_in, p_check_out, p_guests, v_total, v_listing.currency)
  returning id into v_id;
  return v_id;
exception
  when exclusion_violation then
    raise exception 'Someone already holds some of these dates.' using errcode = '23P01';
end $$;

create function public.cancel_booking(p_booking_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.bookings
     set status = 'cancelled', updated_at = now()
   where id = p_booking_id
     and user_id = auth.uid()
     and status = 'confirmed';
  if not found then
    raise exception 'Booking not found.' using errcode = 'P0002';
  end if;
end $$;

revoke execute on function public.create_booking(text, date, date, integer) from public, anon;
revoke execute on function public.cancel_booking(uuid) from public, anon;
grant execute on function public.create_booking(text, date, date, integer) to authenticated;
grant execute on function public.cancel_booking(uuid) to authenticated;
grant execute on function public.booked_ranges(text) to anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
