-- =============================================================
-- EasyMakaan — Complete Supabase Schema
-- Paste this entire script into Supabase SQL Editor and run it.
-- Safe to run multiple times (uses IF NOT EXISTS / OR REPLACE).
-- =============================================================


-- =============================================================
-- EXTENSIONS
-- =============================================================
create extension if not exists "uuid-ossp";


-- =============================================================
-- ENUM TYPES
-- =============================================================
do $$ begin
  create type user_role       as enum ('owner', 'renter');
exception when duplicate_object then null; end $$;

do $$ begin
  create type property_status as enum ('available', 'rented');
exception when duplicate_object then null; end $$;

do $$ begin
  create type inquiry_status  as enum ('pending', 'responded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type contact_status  as enum ('open', 'resolved');
exception when duplicate_object then null; end $$;


-- =============================================================
-- TABLE: profiles
-- One row per auth user. Created automatically on sign-up.
-- =============================================================
create table if not exists public.profiles (
  id          uuid        primary key references auth.users (id) on delete cascade,
  full_name   text,
  email       text,
  phone       text,
  role        user_role   not null default 'renter',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql
  set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    coalesce((new.raw_user_meta_data ->> 'role')::user_role, 'renter')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- =============================================================
-- TABLE: properties
-- =============================================================
create table if not exists public.properties (
  id             uuid           primary key default gen_random_uuid(),
  owner_id       uuid           not null references public.profiles (id) on delete cascade,
  title          text           not null,
  description    text,
  property_type  text           not null default 'apartment',
  city           text           not null,
  address        text,
  rent_amount    integer        not null default 0,
  bedrooms       smallint       not null default 1,
  bathrooms      smallint       not null default 1,
  area_sqft      integer,
  furnishing     text           not null default 'unfurnished',
  images         text[]         not null default '{}',
  status         property_status not null default 'available',
  created_at     timestamptz    not null default now(),
  updated_at     timestamptz    not null default now()
);

drop trigger if exists properties_updated_at on public.properties;
create trigger properties_updated_at
  before update on public.properties
  for each row execute procedure public.set_updated_at();

-- Indexes for the browse/search page
create index if not exists properties_owner_id_idx    on public.properties (owner_id);
create index if not exists properties_city_idx        on public.properties (city);
create index if not exists properties_status_idx      on public.properties (status);
create index if not exists properties_rent_idx        on public.properties (rent_amount);
create index if not exists properties_type_idx        on public.properties (property_type);
create index if not exists properties_created_at_idx  on public.properties (created_at desc);


-- =============================================================
-- TABLE: inquiries
-- Tenant → Owner messages about a specific property
-- =============================================================
create table if not exists public.inquiries (
  id          uuid           primary key default gen_random_uuid(),
  property_id uuid           not null references public.properties (id) on delete cascade,
  renter_id   uuid           not null references public.profiles (id) on delete cascade,
  message     text           not null,
  status      inquiry_status not null default 'pending',
  owner_reply text,
  replied_at  timestamptz,
  created_at  timestamptz    not null default now(),

  -- Prevent duplicate inquiries for the same property by the same renter
  unique (property_id, renter_id)
);

create index if not exists inquiries_property_id_idx  on public.inquiries (property_id);
create index if not exists inquiries_renter_id_idx    on public.inquiries (renter_id);
create index if not exists inquiries_created_at_idx   on public.inquiries (created_at desc);


-- =============================================================
-- TABLE: favorites
-- Tenants bookmarking properties
-- =============================================================
create table if not exists public.favorites (
  id          uuid        primary key default gen_random_uuid(),
  renter_id   uuid        not null references public.profiles (id) on delete cascade,
  property_id uuid        not null references public.properties (id) on delete cascade,
  created_at  timestamptz not null default now(),

  unique (renter_id, property_id)
);

create index if not exists favorites_renter_id_idx   on public.favorites (renter_id);
create index if not exists favorites_property_id_idx on public.favorites (property_id);


-- =============================================================
-- TABLE: contact_messages
-- Public contact form → admin inbox
-- =============================================================
create table if not exists public.contact_messages (
  id         uuid           primary key default gen_random_uuid(),
  name       text           not null,
  email      text           not null,
  phone      text,
  subject    text           not null,
  message    text           not null,
  status     contact_status not null default 'open',
  created_at timestamptz    not null default now()
);

create index if not exists contact_messages_status_idx      on public.contact_messages (status);
create index if not exists contact_messages_created_at_idx  on public.contact_messages (created_at desc);


-- =============================================================
-- ROW LEVEL SECURITY
-- =============================================================

alter table public.profiles          enable row level security;
alter table public.properties        enable row level security;
alter table public.inquiries         enable row level security;
alter table public.favorites         enable row level security;
alter table public.contact_messages  enable row level security;


-- ── profiles ─────────────────────────────────────────────────

-- Anyone can read any profile (needed to show owner name on listing)
drop policy if exists "Profiles are publicly readable"  on public.profiles;
create policy "Profiles are publicly readable"
  on public.profiles for select
  using (true);

-- Users can only update their own profile
drop policy if exists "Users can update own profile"    on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using  (auth.uid() = id)
  with check (auth.uid() = id);


-- ── properties ───────────────────────────────────────────────

-- Anyone can browse available listings
drop policy if exists "Available properties are public"  on public.properties;
create policy "Available properties are public"
  on public.properties for select
  using (status = 'available');

-- Owners can also see their own rented/unavailable listings
drop policy if exists "Owners can see own properties"    on public.properties;
create policy "Owners can see own properties"
  on public.properties for select
  to authenticated
  using (auth.uid() = owner_id);

-- Owners can create listings
drop policy if exists "Owners can create listings"       on public.properties;
create policy "Owners can create listings"
  on public.properties for insert
  to authenticated
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'owner'
    )
  );

-- Owners can update only their own listings
drop policy if exists "Owners can update own listings"   on public.properties;
create policy "Owners can update own listings"
  on public.properties for update
  to authenticated
  using  (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Owners can delete only their own listings
drop policy if exists "Owners can delete own listings"   on public.properties;
create policy "Owners can delete own listings"
  on public.properties for delete
  to authenticated
  using (auth.uid() = owner_id);


-- ── inquiries ────────────────────────────────────────────────

-- Renters can read their own sent inquiries
drop policy if exists "Renters can read own inquiries"         on public.inquiries;
create policy "Renters can read own inquiries"
  on public.inquiries for select
  to authenticated
  using (auth.uid() = renter_id);

-- Owners can read inquiries on their properties
drop policy if exists "Owners can read inquiries on their properties" on public.inquiries;
create policy "Owners can read inquiries on their properties"
  on public.inquiries for select
  to authenticated
  using (
    exists (
      select 1 from public.properties
      where id = inquiries.property_id and owner_id = auth.uid()
    )
  );

-- Renters can submit an inquiry
drop policy if exists "Renters can submit inquiries"           on public.inquiries;
create policy "Renters can submit inquiries"
  on public.inquiries for insert
  to authenticated
  with check (
    auth.uid() = renter_id
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'renter'
    )
  );

-- Owners can update (reply to) inquiries on their properties
drop policy if exists "Owners can reply to inquiries on their properties" on public.inquiries;
create policy "Owners can reply to inquiries on their properties"
  on public.inquiries for update
  using (
    property_id in (
      select id from public.properties
      where owner_id = auth.uid()
    )
  )
  with check (
    property_id in (
      select id from public.properties
      where owner_id = auth.uid()
    )
  );

-- Renters can delete (retract) their own inquiry
drop policy if exists "Renters can delete own inquiries"       on public.inquiries;
create policy "Renters can delete own inquiries"
  on public.inquiries for delete
  to authenticated
  using (auth.uid() = renter_id);


-- ── favorites ────────────────────────────────────────────────

-- Renters can read their own saved properties
drop policy if exists "Renters can read own favorites"         on public.favorites;
create policy "Renters can read own favorites"
  on public.favorites for select
  to authenticated
  using (auth.uid() = renter_id);

-- Renters can save a property
drop policy if exists "Renters can add favorites"              on public.favorites;
create policy "Renters can add favorites"
  on public.favorites for insert
  to authenticated
  with check (auth.uid() = renter_id);

-- Renters can remove a saved property
drop policy if exists "Renters can remove favorites"           on public.favorites;
create policy "Renters can remove favorites"
  on public.favorites for delete
  to authenticated
  using (auth.uid() = renter_id);


-- ── contact_messages ─────────────────────────────────────────

-- Anyone (including visitors not logged in) can submit
-- Use non-trivial check (not bare `true`) to satisfy linter; required fields must be non-empty
drop policy if exists "Anyone can submit a contact message"    on public.contact_messages;
create policy "Anyone can submit a contact message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    name    is not null and name    <> ''
    and email   is not null and email   <> ''
    and message is not null and message <> ''
  );

-- Only the admin email can read messages
-- NOTE: intentionally uses only email, NOT user_metadata (user-editable, insecure in RLS)
drop policy if exists "Admin can view messages"                on public.contact_messages;
create policy "Admin can view messages"
  on public.contact_messages for select
  to authenticated
  using (auth.jwt() ->> 'email' = 'easymakaan@gmail.com');

-- Only admin can mark resolved / update
drop policy if exists "Admin can update messages"              on public.contact_messages;
create policy "Admin can update messages"
  on public.contact_messages for update
  to authenticated
  using (auth.jwt() ->> 'email' = 'easymakaan@gmail.com');

-- Only admin can delete messages
drop policy if exists "Admin can delete messages"              on public.contact_messages;
create policy "Admin can delete messages"
  on public.contact_messages for delete
  to authenticated
  using (auth.jwt() ->> 'email' = 'easymakaan@gmail.com');


-- =============================================================
-- STORAGE BUCKET: property-images
-- Owners upload photos; public read access for listings.
-- =============================================================
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

-- Public reads are served via CDN (bucket is public:true) and bypass RLS entirely.
-- This policy covers authenticated API-level reads only, not broad anonymous listing.
drop policy if exists "Property images are public"             on storage.objects;
create policy "Property images are public"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'property-images');

-- Authenticated owners can upload images
drop policy if exists "Owners can upload property images"      on storage.objects;
create policy "Owners can upload property images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'property-images'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'owner'
    )
  );

-- Owners can delete only their own uploaded images
-- (folder path convention: property-images/{user_id}/filename)
drop policy if exists "Owners can delete own images"           on storage.objects;
create policy "Owners can delete own images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'property-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );


-- =============================================================
-- FUNCTION EXECUTE PERMISSIONS
-- Trigger functions should never be callable by end users.
-- Revoke EXECUTE from anon and authenticated roles so only
-- internal triggers (which run as the function owner) can fire them.
-- =============================================================
revoke execute on function public.handle_new_user() from anon, authenticated;
revoke execute on function public.set_updated_at()  from anon, authenticated;


-- =============================================================
-- DONE
-- All 5 tables, RLS policies, triggers, indexes, and the
-- property-images storage bucket are now ready.
-- =============================================================
