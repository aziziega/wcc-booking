-- ==============================================================================
-- WCC Booking — PostgreSQL Database Schema Migration
-- Migration: 20261120000000_initial_schema.sql
-- ==============================================================================

-- 1. Profiles (Extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Business Info (Singleton Studio Setting)
create table if not exists public.business_info (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'WCC Studio',
  logo_url text,
  phone text,
  address text,
  max_events_per_day int not null default 2,
  updated_at timestamptz not null default now()
);

-- Insert default business info if table is empty
insert into public.business_info (name, phone, address, max_events_per_day)
select 'WCC Studio', '08123456789', 'Indonesia', 2
where not exists (select 1 from public.business_info);

-- 3. Packages (Layanan Paket Jasa WCC)
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price bigint not null, -- dalam Rupiah IDR murni (tanpa desimal)
  includes text[] default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Clients (Data Mempelai & Kontak)
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  bride_name text not null,
  groom_name text not null,
  phone text not null,
  email text,
  bride_instagram text,
  groom_instagram text,
  wedding_date date,
  address text,
  notes text,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Bookings (Reservasi Event Pernikahan)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete restrict,
  package_id uuid references public.packages(id) on delete set null,
  event_date date not null,
  event_time time, -- jam standby tim WCC
  event_type text not null default 'full_day'
    check (event_type in ('akad', 'resepsi', 'lamaran', 'full_day', 'other')),
  location text, -- kota/daerah
  venue_name text, -- nama gedung/hotel
  pic_name text, -- kontak darurat PIC/WO lapangan
  pic_phone text,
  content_preferences text,
  status text not null default 'inquiry'
    check (status in ('inquiry', 'confirmed', 'in_progress', 'done', 'cancelled')),
  total_price bigint not null,
  dp_amount bigint not null default 0,
  discount_amount bigint not null default 0,
  addons jsonb not null default '[]'::jsonb,
  holding_expires_at timestamptz, -- slot hold 30 menit saat invoice aktif
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Payments (Dual Mode: Xendit Gateway + Manual Transfer)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount bigint not null, -- IDR
  payment_type text not null
    check (payment_type in ('dp', 'installment', 'final')),
  payment_method text,
  source text not null default 'manual'
    check (source in ('manual', 'xendit')),
  proof_url text, -- Storage path bukti bayar manual
  xendit_invoice_id text,
  xendit_invoice_url text,
  xendit_external_id text unique,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected', 'expired')),
  paid_at timestamptz,
  verified_by uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- Indexes
-- ==============================================================================
create index if not exists idx_bookings_event_date on public.bookings(event_date);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_client_id on public.bookings(client_id);
create index if not exists idx_payments_booking_id on public.payments(booking_id);
create index if not exists idx_payments_xendit_external_id on public.payments(xendit_external_id) where xendit_external_id is not null;
create index if not exists idx_clients_is_deleted on public.clients(is_deleted) where not is_deleted;

-- ==============================================================================
-- Storage Bucket Setup (payment-proofs)
-- ==============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880, -- 5MB limit
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- ==============================================================================
-- MANDATORY GRANTS (Supabase Post-Oct 2026 Rule)
-- ==============================================================================
grant select on public.profiles to anon;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

grant select on public.business_info to anon;
grant select, insert, update, delete on public.business_info to authenticated;
grant select, insert, update, delete on public.business_info to service_role;

grant select on public.packages to anon;
grant select, insert, update, delete on public.packages to authenticated;
grant select, insert, update, delete on public.packages to service_role;

grant select on public.clients to anon;
grant select, insert, update, delete on public.clients to authenticated;
grant select, insert, update, delete on public.clients to service_role;

grant select on public.bookings to anon;
grant select, insert, update, delete on public.bookings to authenticated;
grant select, insert, update, delete on public.bookings to service_role;

grant select on public.payments to anon;
grant select, insert, update, delete on public.payments to authenticated;
grant select, insert, update, delete on public.payments to service_role;

-- ==============================================================================
-- Row Level Security (RLS) Policies
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.business_info enable row level security;
alter table public.packages enable row level security;
alter table public.clients enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;

-- Helper Function: Get Current User Role
create or replace function public.get_user_role()
returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer stable;

-- 1. Profiles Policies
create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

create policy "profiles_insert" on public.profiles
  for insert to authenticated with check (true);

create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid());

create policy "profiles_delete_owner" on public.profiles
  for delete to authenticated
  using (public.get_user_role() = 'owner' and id != auth.uid());

-- 2. Business Info Policies
create policy "business_read_all" on public.business_info
  for select to public using (true);

create policy "business_update_owner" on public.business_info
  for update to authenticated using (public.get_user_role() = 'owner');

create policy "business_insert_owner" on public.business_info
  for insert to authenticated with check (public.get_user_role() = 'owner');

-- 3. Packages Policies
create policy "packages_read_all" on public.packages
  for select to public using (is_active = true or auth.role() = 'authenticated');

create policy "packages_insert_owner" on public.packages
  for insert to authenticated with check (public.get_user_role() = 'owner');

create policy "packages_update_owner" on public.packages
  for update to authenticated using (public.get_user_role() = 'owner');

create policy "packages_delete_owner" on public.packages
  for delete to authenticated using (public.get_user_role() = 'owner');

-- 4. Clients Policies
create policy "clients_authenticated_crud" on public.clients
  for all to authenticated using (true) with check (true);

create policy "clients_anon_insert_public_booking" on public.clients
  for insert to anon with check (true);

-- 5. Bookings Policies
create policy "bookings_authenticated_crud" on public.bookings
  for all to authenticated using (true) with check (true);

create policy "bookings_anon_insert_public_booking" on public.bookings
  for insert to anon with check (true);

create policy "bookings_anon_read_holding" on public.bookings
  for select to anon using (true);

-- 6. Payments Policies
create policy "payments_authenticated_crud" on public.payments
  for all to authenticated using (true) with check (true);

create policy "payments_anon_insert_public_booking" on public.payments
  for insert to anon with check (true);

-- 7. Storage Bucket Policies (payment-proofs)
create policy "storage_payment_proofs_read" on storage.objects
  for select to authenticated using (bucket_id = 'payment-proofs');

create policy "storage_payment_proofs_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'payment-proofs');
