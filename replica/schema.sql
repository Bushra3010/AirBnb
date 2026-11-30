create extension if not exists btree_gist;

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table hosts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references hosts(id) on delete restrict,
  title text not null,
  description text not null default '',
  place_type text not null check (place_type in ('flat','home','villa','room')),
  city text not null,
  area text not null,
  lat double precision not null,
  lng double precision not null,
  price_per_night integer not null check (price_per_night > 0), -- paise
  cleaning_fee integer not null default 0,
  currency text not null default 'INR',
  max_guests integer not null check (max_guests > 0),
  bedrooms integer not null default 1,
  beds integer not null default 1,
  baths integer not null default 1,
  amenities text[] not null default '{}',
  photos text[] not null default '{}',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on listings (host_id);
create index on listings (city, published);
create index on listings (price_per_night);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete restrict,
  user_id uuid not null references users(id) on delete cascade,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests > 0),
  total integer not null, -- paise
  currency text not null default 'INR',
  status text not null default 'confirmed' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stay_has_length check (check_out > check_in),
  -- two live bookings can never overlap on the same listing
  constraint no_double_booking exclude using gist (
    listing_id with =, daterange(check_in, check_out) with &&
  ) where (status <> 'cancelled')
);
create index on bookings (user_id, check_in);
create index on bookings (listing_id, check_in);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings(id) on delete cascade,
  booking_id uuid not null unique references bookings(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text not null,
  created_at timestamptz not null default now()
);
create index on reviews (listing_id, created_at desc);

create table wishlist_items (
  user_id uuid not null references users(id) on delete cascade,
  listing_id uuid not null references listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
create index on wishlist_items (listing_id);
