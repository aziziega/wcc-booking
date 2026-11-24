# WCC Booking — Design Document / PRD

> **Project:** WCC Booking (Wedding Content Creator — Internal Management Tool)
> **Client:** WCC Business Owner (jual putus)
> **Author:** Azizi Egatri M. + Muthi
> **Date:** 2026-11-18
> **Status:** Draft v5 (Final Candidate) — Awaiting Approval
> **Changelog:** v5 — Added 5 Operational Guardrails: (1) Slot Holding 30-min timer & max_events_per_day team capacity, (2) One-click Pelunasan invoice flow, (3) Safe Reschedule action & Non-Refundable DP legal clause, (4) Add-ons & Manual Discount override support, (5) Merchant-absorbed Xendit fee policy.

---

## 1. Overview & Intent

Sebuah **internal management tool** untuk bisnis Wedding Content Creator (WCC) — fotografer & videografer pernikahan. Sistem ini menggantikan workflow manual via WhatsApp yang rawan double-booking, payment tracking kacau, dan data klien tersebar tanpa rekap.

**Why now:** Klien saat ini mengelola seluruh booking hanya via WhatsApp. Tidak ada kalender terpusat, tidak ada rekap pembayaran, dan tidak ada single source of truth untuk data klien.

**Model bisnis project:** Jual putus (one-time sale) ke klien. Bukan SaaS, bukan multi-tenant.

---

## 2. Goals, Non-Goals, Anti-Goals

### Goals
- **Eliminate double-booking** — kalender visual dengan status booking yang jelas
- **Payment visibility** — rekap DP, cicilan, pelunasan per booking dalam satu tempat
- **Automated payment collection** — kirim link invoice Xendit ke klien via WA, payment auto-verified via webhook
- **Centralized client data** — semua info pasangan pengantin tersimpan terstruktur
- **Quick overview** — dashboard ringkasan bisnis (event bulan ini, revenue, upcoming)
- **Simple & learnable** — user WCC biasanya bukan tech-savvy, UI harus intuitif

### Non-Goals (Out of Scope V1)
- Crew assignment / multi-photographer scheduling
- Project board / kanban editing workflow
- File delivery tracking (Google Drive link management)
- Client-facing portal / booking form publik
- Notification system (email/WA otomatis dari sistem)
- Multi-tenant / SaaS architecture
- Mobile app (responsive web saja)

### Anti-Goals (Hal yang Membuat Ini Gagal Walau Teknis Jalan)
- Dashboard yang terlalu kompleks sehingga owner lebih nyaman balik ke WhatsApp
- Proses input booking yang lebih lambat dari ketik di WA
- UI yang terlihat seperti enterprise software (harus tetap ringan & modern)
- Payment flow yang membingungkan — klien WCC cukup klik link, bayar, selesai

---

## 3. Target Users & Roles

| Role | Akses | Persona |
|------|-------|---------|
| **Owner** | Full access: dashboard analytics, kelola paket layanan, kelola booking & payment, invite staff/admin, Xendit settings | Pemilik bisnis WCC, decision maker, perlu lihat big picture revenue & jadwal |
| **Admin** | Operasional: kelola booking, kelola payment (create invoice & manual), kelola data klien | Staff/asisten yang bantu input data dan follow-up klien |

**Auth Model (Zero-Knowledge):**
- **Developer Zero-Knowledge:** Developer tidak pernah tahu atau mengatur password Owner. Akun Owner pertama dibuat mandiri oleh klien melalui First-Run Setup Wizard (`/setup`) saat database masih baru. Setelah terisi, route `/setup` dikunci permanen.
- **Owner Zero-Knowledge terhadap Staff:** Owner tidak menentukan password staf. Owner cukup menginput nama + email staff di menu Settings, lalu sistem membuat **1-Time Invite Link** (atau email invite Supabase). Staf membuka link tersebut dan membuat password rahasia mereka sendiri.
- **Status Akun:** Tabel `profiles` memiliki kolom `is_active boolean default true`. Jika staf resign, akun bisa dinonaktifkan tanpa menghapus rekaman riwayat kerja.

---

## 4. Core Features

### 4.1 Authentication & Authorization
- **Login:** Email + password via Supabase Auth (`@supabase/ssr`)
- **First-Run Setup Wizard (`/setup`):** Aktif hanya saat `owner` belum ada di database. Klien setup Nama Studio + Akun Owner sendiri secara privat.
- **Staff Onboarding (`/join?token=...`):** Staf mengaktivasi akun dan menentukan password sendiri melalui link undangan sekali pakai.
- **Safe Redirect:** Validasi ketat parameter `?redirect=` untuk mencegah open-redirect vulnerability (hanya menerima internal path `/...`).
- **Role-Based Access Control:** Ditegakkan di tingkat UI, Next.js Middleware, dan Supabase PostgreSQL RLS.
- **Staff Deactivation:** Owner dapat menonaktifkan akun staf yang sudah tidak aktif (`is_active = false`).
- **Session Management:** Auto-refresh session token via Next.js Middleware secara transparan tanpa mengganggu input form.

### 4.2 Dashboard
- **Statistik bulan berjalan:**
  - Total booking (count)
  - Total revenue = **sum of verified payments** (bukan total_price booking — lebih akurat secara finansial)
  - Jumlah event upcoming
  - Outstanding balance (total tagihan belum dibayar)
- **Upcoming events:** 5 event terdekat (nama klien, tanggal, lokasi, status payment)
- **Quick actions:** tombol cepat ke "Tambah Booking" dan "Kalender"
- **Revenue chart sederhana:** bar chart monthly revenue (6 bulan terakhir) — owner only

### 4.3 Kalender Booking
- **View:** bulanan, navigasi antar-bulan
- **Visual:** tanggal yang sudah ada booking ditandai warna berdasarkan status:
  - 🟡 Inquiry (belum konfirmasi)
  - 🟢 Confirmed (deal, ada DP)
  - 🟠 In Progress (hari-H / sedang berlangsung — transisi manual oleh user)
  - 🔵 Done (selesai)
  - 🔴 Cancelled
- **Interaksi:** klik tanggal → lihat detail booking hari itu, atau buat booking baru
- **Anti double-book:** jika sudah ada booking confirmed di tanggal tersebut, tampilkan warning (bukan hard-block, karena WCC bisa handle >1 event jika punya crew cukup)

### 4.4 Manajemen Booking
- **List view:** tabel semua booking dengan filter (status, bulan, search nama klien)
- **Create booking (Internal Admin):** form dengan field:
  - Pilih klien existing atau buat klien baru inline
  - Pilih paket layanan (dari daftar packages) atau harga custom
  - Add-ons (checkbox presets: Sewa Drone, Extra Crew, Same Day Edit)
  - Input Diskon Manual (untuk mengakomodasi tawar-menawar via WhatsApp)
  - Tanggal event, waktu standby, lokasi/venue, kontak PIC/WO
  - Total harga (auto-kalkulasi dari paket + add-on - diskon, bisa di-override)
  - Catatan tambahan
- **Detail booking:** halaman detail per booking menampilkan:
  - Info klien & akun medsos (@instagram, @tiktok)
  - Info event & kontak darurat PIC lapangan
  - Status booking (dengan tombol ubah status — transisi manual)
  - **Aksi Reschedule Tanggal:** Tombol untuk memindahkan tanggal event, dengan validasi otomatis apakah tanggal baru masih memiliki kapasitas tim yang tersedia (`< max_events_per_day`) tanpa menghilangkan histori DP yang sudah dibayar.
  - Riwayat pembayaran (sub-section, lihat 4.6)
  - Sisa tagihan (`total_price - sum(verified_payments)`)
  - **One-Click Invoice Pelunasan:** Tombol otomatis untuk membuat invoice Xendit sejumlah sisa tagihan yang belum lunas, link langsung bisa disalin untuk dikirim ke WA klien menjelang hari-H.
- **Edit & delete** (soft delete — set status cancelled, data tetap ada)

### 4.5 Manajemen Paket Layanan (Owner Only)
- CRUD paket: nama, deskripsi, harga, daftar item yang termasuk (array string)
- Toggle aktif/nonaktif (paket nonaktif tidak muncul di dropdown booking)
- Contoh paket:
  - "Paket Silver — Foto Only, 300 edited photos" — Rp 8.000.000
  - "Paket Gold — Foto + Video Cinematic" — Rp 15.000.000
  - "Paket Platinum — Full Day Foto + Video + Drone + Same Day Edit" — Rp 25.000.000

### 4.6 Payment Tracking (Dual Mode: Xendit + Manual)

Sistem pembayaran mendukung **dua mode** per payment record:

#### Mode 1: Xendit Invoice (Otomatis)
- Admin/Owner klik "Buat Invoice" di halaman booking detail
- Sistem buat invoice via **Xendit Invoice API** (`POST https://api.xendit.co/v2/invoices`)
- Klien menerima **link pembayaran** (admin copy-paste ke WhatsApp klien)
- Klien bayar via: Virtual Account (BCA, BNI, Mandiri, dll), QRIS, E-Wallet (OVO, DANA, GoPay, ShopeePay)
- Setelah klien bayar → Xendit kirim **webhook** ke endpoint kita → payment record **auto-verified**
- Invoice yang expired → status payment otomatis jadi `expired`

#### Mode 2: Manual (Cash / Transfer Langsung)
- Admin/Owner input manual: jumlah, metode, upload bukti transfer
- Status: Pending → Verified / Rejected (manual verification oleh admin/owner)

#### Shared Behavior (Both Modes)
- Setiap booking bisa punya **multiple payment records** (DP, cicilan 1, cicilan 2, pelunasan)
- Per payment record:
  - Jumlah (Rupiah)
  - Tipe: DP / Cicilan / Pelunasan
  - Metode: Transfer Bank / Cash / QRIS / E-Wallet / Lainnya
  - Source: `manual` atau `xendit`
  - Tanggal bayar
  - Bukti transfer (upload gambar — hanya untuk mode manual)
  - Status: `pending` → `verified` / `rejected` / `expired`
  - Link invoice Xendit (jika mode xendit)
  - Catatan
- **Summary per booking:** total dibayar, sisa tagihan, status payment keseluruhan
- Owner bisa lihat rekap payment across all bookings (filtered by month/status)

### 4.7 Xendit Integration Detail

#### Invoice Creation Flow
```
Admin klik "Buat Invoice"
       │
       ▼
  Form: jumlah, tipe (DP/cicilan/pelunasan), deskripsi
       │
       ▼
  Next.js API Route → POST https://api.xendit.co/v2/invoices
  Body: {
    external_id: "wcc-{booking_id}-{payment_id}",
    amount: jumlah,
    currency: "IDR",
    description: "DP Paket Gold - Andi & Sari",
    invoice_duration: 86400 (24 jam, configurable),
    success_redirect_url: "{APP_URL}/bookings/{id}?payment=success",
    failure_redirect_url: "{APP_URL}/bookings/{id}?payment=failed"
  }
       │
       ▼
  Xendit returns: { id, invoice_url, status: "PENDING" }
       │
       ▼
  Simpan ke DB: xendit_invoice_id, xendit_invoice_url
  Admin copy link invoice → kirim ke klien via WhatsApp
```

#### Webhook Callback Flow
```
Klien bayar via link Xendit
       │
       ▼
  Xendit POST → /api/xendit/webhook
  Header: x-callback-token (untuk verifikasi)
  Body: { id, external_id, status: "PAID", paid_at, payment_method, ... }
       │
       ▼
  Verifikasi x-callback-token === XENDIT_CALLBACK_TOKEN (env var)
       │
       ▼
  Parse external_id → extract booking_id + payment_id
       │
       ▼
  Update payment record: status = "verified", paid_at, payment_method
       │
       ▼
  Response: 200 OK
```

#### Security & Edge Cases
- **Webhook verification:** Setiap incoming webhook WAJIB diverifikasi via `x-callback-token` header yang di-match dengan token dari Xendit Dashboard
- **Idempotency:** Cek apakah payment sudah `verified` sebelum update (Xendit bisa kirim webhook duplikat, retry sampai 6x)
- **Invoice expiry:** Default 24 jam. Jika expired, Xendit kirim webhook dengan status `EXPIRED` → update payment status jadi `expired`
- **Xendit mode:** Test mode (sandbox) untuk development, Live mode untuk production. Diatur via env var `XENDIT_SECRET_KEY`
- **Fee Policy:** Biaya transaksi Xendit (QRIS ~0.7%, VA ~Rp 4.500) diserap oleh merchant (studio) secara default agar nominal tagihan pengantin tetap bulat dan tidak ada biaya receh yang mengurangi kenyamanan booking.

### 4.8 Manajemen Data Klien
- **List:** tabel semua klien, search by nama/no HP
- **Create/Edit** klien:
  - Nama mempelai wanita & pria
  - No. WhatsApp (clickable `wa.me/` link)
  - Email (opsional — juga dipakai untuk Xendit invoice `payer_email`)
  - Tanggal pernikahan
  - Alamat
  - Catatan khusus (alergi, request spesifik, dll)
- **Detail klien:** info + daftar booking terkait (history)
- **Soft delete** (data tetap ada untuk historical)

### 4.9 Settings (Owner Only)
- Edit profil (nama, avatar)
- Manage admin users (invite via 1-time link, nonaktifkan staff `is_active = false`)
- Informasi bisnis WCC (nama bisnis, logo — untuk tampil di dashboard header & public booking)
- Xendit configuration status (connected/not connected — API key diset via env var, bukan via UI untuk keamanan)

### 4.10 Public Booking Flow (3-Step Stepper Wizard `/booking`)
Halaman publik yang ramah mobile (dapat diletakkan di Bio Instagram atau dikirim via WA):
- **Langkah 1: Tanggal & Paket:**
  - Pilih Tanggal Wedding (dengan indikator status slot availability).
  - Pilih Jenis Acara: Akad Saja, Resepsi Saja, Lamaran, Full Day.
  - Pilih Kartu Paket Layanan (Silver, Gold, Platinum, Custom) beserta deskripsi benefit.
- **Langkah 2: Data Pasangan & Acara:**
  - Identitas Pasangan: Nama Pengantin Wanita & Pria, WhatsApp, Instagram & TikTok (@username).
  - Venue: Nama Gedung/Hotel/Rumah, Kota, Jam Standby Tim WCC.
  - Kontak Lapangan: Nama & WhatsApp PIC/WO/Keluarga (agar tim lapangan tidak mengganggu pengantin).
  - Catatan Khusus: Preferensi tone video, lagu favorit, atau fokus momen.
- **Langkah 3: Review & Pembayaran DP:**
  - Rincian ringkasan pesanan & total harga.
  - Nominal DP yang harus dibayar (misal Rp 2.000.000 atau persentase tertentu).
  - **Auto-Save Lead & Slot Holding (30 Menit):** Data langsung tersimpan di database dengan status `inquiry`. Begitu invoice Xendit dibuat, slot tanggal dikunci sementara (`holding_expires_at = now() + 30 minutes`) agar calon pengantin lain tidak bisa mengambil slot yang sama dalam 30 menit. Jika tidak dibayar dalam 30 menit, invoice kedaluwarsa dan slot otomatis terbuka kembali.
  - **Klausul Hukum Non-Refundable:** Terdapat checkbox persetujuan syarat & ketentuan: *"Saya menyetujui bahwa uang muka (DP) yang dibayarkan bersifat mengikat jadwal dan non-refundable (tidak dapat dikembalikan jika terjadi pembatalan sepihak)."*
  - Tombol **"Bayar DP Sekarang"** → Membuka Xendit Invoice (QRIS, VA BCA/Mandiri/BRI, E-wallet).
  - Saat webhook Xendit menerima pembayaran berhasil → status booking otomatis berubah menjadi `confirmed`.
- **Layar Selesai (`/booking/success`):**
  - Tanda terima digital, nomor referensi booking, dan tombol cepat **"Konfirmasi via WhatsApp"** ke studio.

---

## 5. Database Schema

```sql
-- ==========================================
-- WCC Booking — Supabase PostgreSQL Schema
-- ==========================================

-- 1. Profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Business Info (singleton — 1 row only)
create table public.business_info (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'WCC Studio',
  logo_url text,
  phone text,
  address text,
  max_events_per_day int not null default 2, -- kapasitas tim per hari (anti double-booking berlebih)
  updated_at timestamptz not null default now()
);

-- 3. Packages (service packages)
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price bigint not null, -- stored in IDR (no decimals)
  includes text[] default '{}', -- array of included items
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Clients (couples)
create table public.clients (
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

-- 5. Bookings
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id),
  package_id uuid references public.packages(id), -- nullable for custom pricing
  event_date date not null,
  event_time time, -- waktu standby WCC
  event_type text default 'full_day' check (event_type in ('akad', 'resepsi', 'lamaran', 'full_day', 'other')),
  location text, -- kota / daerah
  venue_name text, -- nama gedung / hotel
  pic_name text, -- kontak PIC / WO lapangan
  pic_phone text,
  content_preferences text, -- request khusus gaya video / tone
  status text not null default 'inquiry'
    check (status in ('inquiry', 'confirmed', 'in_progress', 'done', 'cancelled')),
  total_price bigint not null,
  dp_amount bigint not null default 0,
  discount_amount bigint not null default 0, -- potongan diskon manual / promo
  addons jsonb not null default '[]', -- rincian add-on yang dipilih [{ name, price }]
  holding_expires_at timestamptz, -- batas waktu slot hold saat invoice DP aktif (30 menit)
  notes text,
  created_by uuid references public.profiles(id), -- null jika dari public form
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Payments (dual-mode: manual + xendit)
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount bigint not null, -- IDR
  payment_type text not null
    check (payment_type in ('dp', 'installment', 'final')),
  payment_method text, -- filled by xendit webhook or manual input (e.g. 'BANK_TRANSFER', 'QRIS', 'cash')
  source text not null default 'manual'
    check (source in ('manual', 'xendit')),
  -- Manual-specific fields
  proof_url text, -- Supabase Storage path (manual upload only)
  -- Xendit-specific fields
  xendit_invoice_id text, -- Xendit invoice ID
  xendit_invoice_url text, -- Payment link for client
  xendit_external_id text unique, -- Our reference: "wcc-{booking_id}-{payment_id}"
  -- Shared fields
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected', 'expired')),
  paid_at timestamptz,
  verified_by uuid references public.profiles(id), -- manual verification only
  notes text,
  created_at timestamptz not null default now()
);

-- ==========================================
-- Indexes
-- ==========================================
create index idx_bookings_event_date on public.bookings(event_date);
create index idx_bookings_status on public.bookings(status);
create index idx_bookings_client_id on public.bookings(client_id);
create index idx_payments_booking_id on public.payments(booking_id);
create index idx_payments_xendit_external_id on public.payments(xendit_external_id) where xendit_external_id is not null;
create index idx_clients_is_deleted on public.clients(is_deleted) where not is_deleted;

-- ==========================================
-- MANDATORY GRANTS (Supabase post-Oct 2026)
-- ==========================================
-- Ref: LineUp Gym notes — tabel baru WAJIB grant eksplisit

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
```

### RLS Policies

```sql
-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.business_info enable row level security;
alter table public.packages enable row level security;
alter table public.clients enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;

-- Helper function: get user role
create or replace function public.get_user_role()
returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer stable;

-- Profiles: users can read all, update own
create policy "profiles_select" on public.profiles for select to authenticated using (true);
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid());
create policy "profiles_insert" on public.profiles for insert to authenticated with check (true);
-- Owner can delete admin profiles
create policy "profiles_delete_owner" on public.profiles for delete to authenticated
  using (public.get_user_role() = 'owner' and id != auth.uid());

-- Business Info: all authenticated can read, owner can update
create policy "business_read" on public.business_info for select to authenticated using (true);
create policy "business_update" on public.business_info for update to authenticated
  using (public.get_user_role() = 'owner');
create policy "business_insert" on public.business_info for insert to authenticated
  with check (public.get_user_role() = 'owner');

-- Packages: all authenticated can read, owner can CUD
create policy "packages_read" on public.packages for select to authenticated using (true);
create policy "packages_insert" on public.packages for insert to authenticated
  with check (public.get_user_role() = 'owner');
create policy "packages_update" on public.packages for update to authenticated
  using (public.get_user_role() = 'owner');
create policy "packages_delete" on public.packages for delete to authenticated
  using (public.get_user_role() = 'owner');

-- Clients, Bookings, Payments: all authenticated can CRUD
create policy "clients_all" on public.clients for all to authenticated using (true) with check (true);
create policy "bookings_all" on public.bookings for all to authenticated using (true) with check (true);
create policy "payments_all" on public.payments for all to authenticated using (true) with check (true);

-- Payments: webhook endpoint uses service_role key (bypasses RLS)
-- No additional anon policy needed — webhook hits API route with service_role
```

### Supabase Storage

```
Bucket: payment-proofs
  - Public: false (private — accessed via signed URLs)
  - File size limit: 5MB
  - Allowed MIME: image/jpeg, image/png, image/webp
  - Structure: payment-proofs/{booking_id}/{payment_id}.{ext}

RLS: any authenticated user can upload (INSERT) and read (SELECT) within the bucket.
```

---

## 6. Tech Stack & Architecture

| Layer | Technology | Reason |
|-------|-----------|--------|
| **Framework** | Next.js 15+ (App Router) | Preferred stack, SSR/SSG, file-based routing |
| **Language** | TypeScript | Type safety, autocompletion |
| **Styling** | Tailwind CSS | Preferred stack, utility-first |
| **UI Components** | shadcn/ui (Radix primitives) | Accessible, customizable, no vendor lock-in |
| **Data Fetching** | TanStack React Query | Cache management, optimistic updates, preferred stack |
| **Backend & DB** | Supabase (PostgreSQL + Auth + Storage) | Preferred stack, RLS, real-time capable |
| **Payment Gateway** | Xendit (Invoice API v2) | Indonesian payment methods, VA/QRIS/e-wallet support |
| **Date Handling** | date-fns | Lightweight, tree-shakeable |
| **Charts** | Recharts (via shadcn/ui charts) | Simple bar/line charts for dashboard |
| **Form Handling** | React Hook Form + Zod | Validation, preferred pattern |
| **Icons** | Lucide React | Consistent icon set, used in shadcn |
| **Deployment** | Vercel | Zero-config Next.js hosting |

### Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                     Client                           │
│              (Browser — Responsive)                  │
├─────────────────────────────────────────────────────┤
│            Next.js App Router (SSR)                  │
│  ┌────────────┐  ┌──────────┐  ┌─────────────────┐  │
│  │ Server     │  │ Client   │  │ API Routes      │  │
│  │ Components │  │Components│  │ ┌─────────────┐ │  │
│  │            │  │          │  │ │/api/xendit/  │ │  │
│  │            │  │          │  │ │ create-inv.  │ │  │
│  │            │  │          │  │ │ webhook      │ │  │
│  └──────┬─────┘  └────┬─────┘  │ └─────────────┘ │  │
│         │             │        └────────┬────────┘  │
│  ┌──────┴─────────────┴─────────────────┴────────┐  │
│  │         Supabase Client (@supabase/ssr)        │  │
│  └──────────────────┬────────────────────────────┘  │
├─────────────────────┼───────────────────────────────┤
│                     │  HTTPS                         │
│  ┌──────────────────┴──────────────────────┐        │
│  │            Supabase Cloud                │        │
│  │  ┌──────┐  ┌──────┐  ┌───────────────┐  │        │
│  │  │ Auth │  │  DB  │  │   Storage     │  │        │
│  │  │      │  │(PgSQL│  │(payment-proofs│  │        │
│  │  │      │  │+ RLS)│  │   bucket)     │  │        │
│  │  └──────┘  └──────┘  └───────────────┘  │        │
│  └─────────────────────────────────────────┘        │
│                                                      │
│  ┌──────────────────────────────────────────┐        │
│  │          Xendit Payment Gateway           │        │
│  │  ┌──────────────┐  ┌──────────────────┐  │        │
│  │  │ Invoice API  │  │ Webhook Callback │  │        │
│  │  │ (create inv.)│  │ (payment status) │  │        │
│  │  └──────────────┘  └──────────────────┘  │        │
│  └──────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────┘
```

### Environment Variables & Multi-Branch Matrix

Proyek menggunakan strategi **3 Git Branches** dengan isolasi environment dan database yang ketat:

| Branch | Target Environment | Supabase DB | Xendit Gateway | URL Origin |
|---|---|---|---|---|
| `dev` | Localhost Development | Supabase Dev / Local | Sandbox (`xnd_development_...`) | `http://localhost:3000` |
| `staging` | Vercel Preview (Testing Klien) | Supabase Staging Project | Sandbox (`xnd_development_...`) | `https://staging-wcc.vercel.app` |
| `main` | Vercel Production (Live Klien) | Supabase Prod Project (Resmi Klien) | Live (`xnd_production_...`) | `https://app.wccstudio.com` |

```env
# Supabase (Sesuaikan per branch dev/staging/main)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # server-side only, for webhook handler

# Xendit (Sandbox untuk dev & staging, Live untuk main)
XENDIT_SECRET_KEY=xnd_development_xxx
XENDIT_CALLBACK_TOKEN=xxx  # from Xendit Dashboard > Settings > Webhooks

# App URL (Penting untuk return redirect Xendit Invoice & Invite Links)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 7. Page Structure & Routing

```
/booking                  — Public multi-step booking stepper wizard (Bio IG / WhatsApp link)
/booking/success          — Public booking confirmation & receipt screen
/setup                    — First-run Setup Wizard (only if owner count == 0)
/join                     — Staff 1-time invite onboarding page (?token=...)
/login                    — Login page (public)
/dashboard                — Dashboard overview (default after login)
/calendar                 — Calendar view (monthly)
/bookings                 — Booking list + filters
/bookings/new             — Create new booking
/bookings/[id]            — Booking detail + payments + create invoice
/bookings/[id]/edit       — Edit booking
/clients                  — Client list
/clients/new              — Create new client
/clients/[id]             — Client detail + booking history
/clients/[id]/edit        — Edit client
/packages                 — Package management (owner only)
/settings                 — Business info + user management (owner only)

# API Routes (server-side only)
/api/xendit/create-invoice  — POST: create Xendit invoice for a payment
/api/xendit/webhook         — POST: receive Xendit payment callback (public endpoint, verified via token)
```

### Layout Structure
```
┌─────────────────────────────────────────┐
│  Sidebar (collapsible)  │   Top Bar     │
│  ┌───────────────────┐  │  (user info,  │
│  │ Logo / Brand      │  │   logout)     │
│  │ ─────────────     │  ├──────────────┤
│  │ 📊 Dashboard      │  │              │
│  │ 📅 Kalender       │  │              │
│  │ 📋 Booking        │  │   Main       │
│  │ 👥 Klien          │  │   Content    │
│  │ 📦 Paket *        │  │   Area       │
│  │ ⚙️ Settings *     │  │              │
│  │                   │  │              │
│  │ * = Owner only    │  │              │
│  └───────────────────┘  │              │
└─────────────────────────┴──────────────┘
```

---

## 8. UI/UX Direction

- **Design language:** Clean, modern dashboard. Referensi visual: shadcn/ui dashboard template.
- **Color scheme:** Neutral base (slate/zinc) + 1 accent color yang warm/elegant (amber atau rose — cocok dengan tema wedding). Detail warna bisa disesuaikan dengan branding klien.
- **Responsiveness:** Desktop-first, tapi fully usable di tablet & mobile (sidebar collapse ke hamburger).
- **Language:** UI dalam **Bahasa Indonesia** (label, placeholder, status, dll) — karena user/klien orang Indonesia.
- **Typography:** Inter (body) + satu display font untuk headings (opsional).
- **Key UX principles:**
  - Form input booking harus bisa selesai < 30 detik (lebih cepat dari ketik di WA)
  - Kalender harus bisa dilihat dalam 1 screen tanpa scroll
  - Payment status harus terlihat jelas di setiap level (booking list, detail, dashboard)
  - Konfirmasi sebelum aksi destruktif (cancel booking, delete)
  - Invoice link harus bisa di-copy 1 klik (untuk paste ke WhatsApp klien)

---

## 9. Approaches Considered

### Opsi 1: Lean Booking & Payment Tracker ✅ (DIPILIH)
Fokus ke pain point terbesar: kalender anti-bentrok + rekap pembayaran + Xendit payment gateway. Dashboard + booking + payment + data klien + paket layanan. 2 role (Owner, Admin).

**Kelebihan:** Scope terfokus, solve biggest pain, payment otomatis via Xendit.
**Kekurangan:** Belum ada workflow tracking post-production.

### Opsi 2: Full Project Lifecycle Manager ❌ (TIDAK DIPILIH)
Semua di Opsi 1, plus project board kanban, crew assignment, delivery tracking, timeline & deadline alerts.

**Alasan tidak dipilih:** Scope terlalu besar untuk jual putus V1. Fitur ini bisa jadi V2/upsell nanti jika klien butuh.

---

## 10. Future Phases (Post-V1)

| Phase | Scope | Trigger |
|-------|-------|---------|
| **Phase 2: Landing Page Portfolio** | Halaman publik: galeri karya, daftar paket, form inquiry, testimoni | Setelah V1 selesai dan stabil |
| **Phase 3: Project Lifecycle** | Kanban board, crew assignment, delivery tracking | Jika klien butuh atau upsell maintenance |
| **Phase 4: Client Portal** | Klien bisa cek status booking & payment sendiri | Jika volume booking tinggi |
| **Phase 5: Auto-Notification** | WA/email otomatis: reminder payment, konfirmasi booking | Jika klien mau upgrade |

---

## 11. Technical Notes

### Supabase-Specific
1. **Mandatory Grants:** Semua tabel baru **WAJIB** include explicit GRANT statements (ref: LineUp Gym notes — Supabase breaking change post-Oct 2026). Sudah dimasukkan di schema di atas.
2. **Supabase SSR Client:** Gunakan `@supabase/ssr` untuk server-side auth (cookie-based session), bukan `@supabase/auth-helpers-nextjs` yang deprecated.
3. **Storage:** Bucket `payment-proofs` untuk upload bukti transfer manual. Private bucket, akses via signed URL. RLS: any authenticated user can upload and read.
4. **Soft Delete Pattern:** Clients menggunakan `is_deleted` boolean. Bookings menggunakan status `cancelled`. Tidak ada hard delete untuk menjaga historical data.
5. **Price Storage:** Semua harga disimpan dalam **bigint (IDR, tanpa desimal)**. Format display di frontend menggunakan `Intl.NumberFormat('id-ID')`.
6. **Timezone:** Semua timestamp disimpan dalam UTC (`timestamptz`). Display di frontend dikonversi ke WIB (Asia/Jakarta).
7. **Initial Owner Setup:** Owner pertama dibuat manual via Supabase Dashboard (Auth → create user, lalu insert ke `profiles` table dengan role `owner`). Seed script opsional.

### Xendit-Specific
1. **API Version:** Invoice API v2 (`POST https://api.xendit.co/v2/invoices`).
2. **Authentication:** HTTP Basic Auth — `XENDIT_SECRET_KEY` sebagai username, password kosong, di-encode Base64.
3. **Sandbox vs Live:** Key prefix `xnd_development_` = sandbox, `xnd_production_` = live. Switch via env var saja, kode sama.
4. **Webhook Security:** Verifikasi `x-callback-token` header di setiap incoming webhook. Token diambil dari Xendit Dashboard.
5. **Webhook Retry:** Xendit retry hingga 6x dengan exponential backoff jika server tidak response 2xx.
6. **Idempotency:** Cek status payment sebelum update — jangan proses webhook duplikat.
7. **Invoice Duration:** Default 24 jam (86400 detik). Configurable per invoice.
8. **Webhook URL harus HTTPS publik** — saat development lokal, gunakan ngrok/cloudflared tunnel.
9. **Supported Payment Methods (otomatis dari Xendit, tidak perlu konfigurasi per-method):** Virtual Account (BCA, BNI, BRI, Mandiri, Permata, dll), QRIS, E-Wallet (OVO, DANA, GoPay, ShopeePay, LinkAja), Retail Outlet (Alfamart, Indomaret), Credit/Debit Card.

---

## 12. Builder's Calls

Keputusan yang dibuat tanpa instruksi eksplisit dari Azizi (default sensible):

| Keputusan | Alasan |
|-----------|--------|
| Paket layanan dikelola via CRUD di dashboard (bukan hardcode) | Fleksibel, klien bisa ubah sendiri tanpa developer |
| shadcn/ui sebagai component library | Konsisten dengan stack preferensi Azizi, accessible, customizable |
| Anti double-book berupa **warning** bukan hard-block | WCC bisa handle >1 event/hari jika punya crew cukup |
| Soft delete (bukan hard delete) | Menjaga data historis untuk tracking revenue |
| UI dalam Bahasa Indonesia | Target user = orang Indonesia non-tech |
| Invite-only registration via direct create (bukan magic link) | Simpel, tanpa SMTP setup. Cocok untuk tim kecil |
| `bigint` untuk harga IDR | Menghindari floating point errors, IDR tidak pakai desimal |
| Supabase Storage untuk bukti transfer manual | Sudah built-in, tidak perlu setup S3 terpisah |
| Revenue = sum of verified payments (bukan total_price booking) | Lebih akurat secara finansial |
| Booking status `in_progress` = 🟠 orange di kalender, transisi manual | Hari-H shooting perlu dikonfirmasi manusia, bukan otomatis |
| Xendit API key diset via env var (bukan via UI) | Keamanan — API key tidak disimpan di database |
| Invoice link di-copy manual ke WA klien (bukan auto-send) | V1 tanpa integrasi WA otomatis, sesuai non-goals |
| Initial Owner dibuat via Supabase Dashboard manual | Chicken-and-egg: perlu 1 owner untuk invite admin. Seed script opsional |
