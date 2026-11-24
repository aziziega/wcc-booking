# Task 2: Database Schema & Migration Script

> **Path:** `docs/superpowers/plans/tasks/task-2-database-schema-migration-script.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅
> **Prerequisites:** Task 1 (Project Scaffolding)

---

## 🎯 Goal
Menulis skrip migrasi database PostgreSQL Supabase lengkap (6 tabel: `profiles`, `business_info`, `packages`, `clients`, `bookings`, `payments`), Row Level Security (RLS) policies, hak akses eksplisit post-Oct 2026 (`GRANT`), serta membuat file TypeScript database types.

---

## 📂 Target Files
- **Create:** `supabase/migrations/20261120000000_initial_schema.sql`
- **Create:** `src/types/database.ts`
- **Test:** `tests/integration/schema-grants.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - File SQL migration siap dieksekusi di Supabase SQL Editor / CLI.
  - TypeScript types: `Profile`, `BusinessInfo`, `Package`, `Client`, `Booking`, `Payment`, `PaymentType`, `PaymentStatus`, `BookingStatus`.

---

## 🧪 Implementation Steps (TDD)

- [x] **Step 1: Tulis Test Verifikasi Integritas Schema & Grants**
- [x] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
- [x] **Step 3: Tulis `supabase/migrations/20261120000000_initial_schema.sql` & TypeScript Types**
- [x] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
- [x] **Step 5: Commit Perubahan**

---

## 🏆 Definition of Done (DoD)
File migrasi `20261120000000_initial_schema.sql` siap pakai, verifikasi grants & tabel lolos test, dan `src/types/database.ts` siap diimpor untuk type safety di modul-modul berikutnya.
