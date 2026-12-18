-- ABS GADGET shared inventory and enquiry database.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  condition text not null,
  storage text,
  price numeric(14,2) not null check (price >= 0),
  battery_health text,
  image_url text,
  description text,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text,
  phone text,
  items jsonb not null,
  total numeric(14,2),
  enquiry_type text,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.enquiries enable row level security;

drop policy if exists "Public can read available product catalogue" on public.products;
create policy "Public can read available product catalogue"
on public.products for select to anon, authenticated using (true);

-- No public insert/update/delete policies are created.
-- Enquiry writes and all inventory mutations use the server-only SUPABASE_SECRET_KEY.
