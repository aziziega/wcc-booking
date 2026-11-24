# 💍 WCC Booking Management & Public Portal

> **Sistem Manajemen Operasional Internal & Portal Reservasi Publik untuk Studio Wedding Content Creator (WCC).**  
> Dibangun dengan model bisnis jual-putus (*single-tenant self-hosted*) yang aman, performan, dan terintegrasi otomatis dengan payment gateway Xendit.

---

## 🌟 Fitur Utama

1. **Portal Booking Publik Ramah HP (`/booking`):**
   - Stepper wizard 3-langkah (Tanggal & Paket -> Data Pengantin & Venue -> Review & Bayar DP).
   - Jaminan slot holding 30 menit saat invoice DP aktif mencegah *double-booking*.
   - Klausul hukum persetujuan **DP Non-Refundable**.
   - Halaman konfirmasi sukses terintegrasi tombol WhatsApp ke studio.

2. **Panel Admin & Kalender Peliputan (`/admin`):**
   - **Kalender Bulanan Interaktif:** Visualisasi 5 status booking (Inquiry, Confirmed, In Progress, Done, Cancelled) beserta detail agenda.
   - **Engine Anti-Tabrakan Slot:** Membatasi reservasi berdasarkan kuota harian tim studio (`max_events_per_day`).
   - **Form Booking Manual:** Pencatatan booking fleksibel dengan dukungan input diskon negosiasi WA.
   - **Reschedule Engine:** Validasi slot kosong di tanggal baru tanpa menghanguskan histori pembayaran.

3. **Integrasi Pembayaran Xendit & Manual:**
   - Pembuatan invoice instan untuk DP dan **One-Click Pelunasan** (`total - verified_payments`).
   - Webhook handler terproteksi token otentikasi dan pengecekan *idempotency*.
   - Form pencatatan transfer bank manual + upload bukti bayar ke Supabase Storage (`payment-proofs`).

4. **Dashboard Analitik Bisnis (Owner Only):**
   - Metrik finansial riil (*verified revenue*, total booking, outstanding balance).
   - Visualisasi grafik batang arus kas bulanan menggunakan Recharts.
   - Tabel agenda 5 acara mendatang.

5. **Keamanan & Zero-Knowledge Auth:**
   - First-run Setup Wizard (`/setup`) yang otomatis terkunci permanen setelah akun Owner pertama dibuat.
   - Sistem undangan staf privat 1-time token (`/join?token=...`). Developer tidak pernah memegang kredensial studio.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15+ (App Router, Server Actions)
- **Language:** TypeScript 5+
- **Styling:** Tailwind CSS v4
- **Database & Storage:** Supabase (PostgreSQL, Row Level Security, Storage Buckets)
- **Payment Gateway:** Xendit Invoice API v2
- **Testing:** Vitest (TDD, Integration, & E2E lifecycle)

---

## 🚀 Memulai Proyek (Local Development)

### 1. Prasyarat
- Node.js v20+ atau v22+
- Akun Supabase & Akun Xendit

### 2. Instalasi
```bash
# Clone repository
git clone <repo-url>
cd wcc-booking

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
```

Isi konfigurasi `.env.local` sesuai kunci Supabase dan Xendit Anda.

### 3. Setup Database
Jalankan file migrasi SQL di Supabase SQL Editor:
```
supabase/migrations/20261120000000_initial_schema.sql
```

### 4. Menjalankan Aplikasi
```bash
# Jalankan test suite
npm run test

# Jalankan server development
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

---

## 📚 Dokumentasi Terkait
- [Panduan Setup Manual (Azizi)](file:///D:/project/wcc-booking/MANUAL_SETUP_GUIDE.md)
- [Panduan Handover Klien](file:///D:/project/wcc-booking/docs/handover-guide.md)
- [Kamus Konteks & Bisnis (CONTEXT.md)](file:///D:/project/wcc-booking/CONTEXT.md)
- [Aturan Engineering & Guardrails (CLAUDE.md)](file:///D:/project/wcc-booking/CLAUDE.md)
- [Spesifikasi Teknis Lengkap (PRD v5)](file:///D:/project/wcc-booking/docs/superpowers/specs/2026-11-18-wcc-booking-design.md)
