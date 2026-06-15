-- Create contact_messages table
create table if not exists public.contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  phone       text,
  subject     text not null,
  message     text not null,
  status      text not null default 'open' check (status in ('open', 'resolved')),
  created_at  timestamptz not null default now()
);

-- Index for fast search / ordering
create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status);

-- Enable Row Level Security
alter table public.contact_messages enable row level security;

-- Anyone (including anonymous visitors) can INSERT a message
create policy "Anyone can submit a contact message"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated users whose email matches the admin email OR have role=admin can SELECT / UPDATE / DELETE
create policy "Admin can view all messages"
  on public.contact_messages
  for select
  to authenticated
  using (
    auth.jwt() ->> 'email' = 'support@easymakaan.com'
    or (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can update messages"
  on public.contact_messages
  for update
  to authenticated
  using (
    auth.jwt() ->> 'email' = 'support@easymakaan.com'
    or (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

create policy "Admin can delete messages"
  on public.contact_messages
  for delete
  to authenticated
  using (
    auth.jwt() ->> 'email' = 'support@easymakaan.com'
    or (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
