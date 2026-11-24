# WCC Booking — Sub-Task Index & Build Order

> **Parent PRD:** `docs/superpowers/specs/2026-11-18-wcc-booking-design.md`  
> **Master Plan:** `docs/superpowers/plans/2026-11-20-wcc-booking-implementation.md`  
> **Approach:** Modular, Bounded-Context Task Execution (inspired by DamnItsFun spec architecture)

---

## 🎯 Mengapa Dipecah per File Task?

1. **Zero Context Pollution:** Agen AI yang mengerjakan Task 3 hanya perlu membaca `task-3...md`, tanpa terbebani ratusan baris kode dari task lain.
2. **Definisi Selesai (DoD) Jelas:** Setiap file memiliki *Handoff Artifact* eksplisit yang menjadi prasyarat untuk task berikutnya.
3. **Pola Eksekusi Terstruktur:** Setiap task mengikuti siklus TDD (Write failing test -> Run fail -> Implement -> Run pass -> Commit).

---

## 🗺️ Build Order & Dependencies

```
Task 1: Foundation & Supabase SSR
  │
  ▼
Task 2: Database Schema & Migration SQL
  │
  ▼
Task 3: Zero-Knowledge Auth & Setup Wizard
  │
  ├──► Task 4: Master Data, Studio Profile & Staff
  │      │
  │      ▼
  └──► Task 5: Core Booking Management & Calendar
         │
         ▼
       Task 6: Xendit Payment Gateway & Webhook
         │
         ▼
       Task 7: Public Booking Stepper Wizard (/booking)
         │
         ▼
       Task 8: Dashboard Analytics & Revenue
         │
         ▼
       Task 9: E2E Verification & Handover Guide
```

---

## 📋 Daftar File Sub-Task

| # | File Task | Modul / Fokus | Handoff Artifact (Prasyarat Task Berikutnya) |
|---|---|---|---|
| **01** | `task-1-project-initialization-supabase-client-setup.md` | Next.js 15, Tailwind, Supabase SSR Clients, Env Zod | Next.js app berjalan, Supabase clients & Zod env tervalidasi via Vitest. |
| **02** | `task-2-database-schema-migration-script.md` | PostgreSQL Schema, RLS, Mandatory Grants, TS Types | File migration SQL lengkap dengan 6 tabel, RLS, grant, dan `database.ts`. |
| **03** | `task-3-zero-knowledge-auth-setup-wizard.md` | Auth Zero-Knowledge, `/setup`, `/login`, `/join`, Middleware | Sistem login & first-run wizard berjalan, redirect aman anti open-redirect. |
| **04** | `task-4-master-data-studio-profile-staff.md` | Paket Layanan CRUD, Profil Studio, Staff Invite Generator | Owner bisa kelola paket, setting studio (`max_events_per_day`), dan link staf. |
| **05** | `task-5-core-booking-management-calendar.md` | Kalender Bulanan, Slot Engine, Booking CRUD, Reschedule | Kalender 5 status, form internal booking, dan tombol reschedule aktif. |
| **06** | `task-6-xendit-payment-gateway-webhook.md` | Xendit Invoice v2, Webhook Token Security, Manual Payment | Invoice DP/Pelunasan Xendit aktif, webhook auto-verify, upload bukti bayar. |
| **07** | `task-7-public-booking-stepper-wizard.md` | Public Stepper `/booking`, 30-min Slot Hold, Auto-Save Lead | Calon pengantin bisa isi form 3 langkah dari HP & langsung bayar DP Xendit. |
| **08** | `task-8-dashboard-analytics-overview.md` | Statistik Verified Revenue, Chart Recharts, Upcoming Events | Dashboard Owner & Admin menampilkan metrik finansial riil dan event terdekat. |
| **09** | `task-9-e2e-verification-handover.md` | Lifecycle E2E Testing, Production Build, Handover Guide | Seluruh test suite lolos, `npm run build` sukses, dokumen handover siap. |

---

## 🛡️ Aturan Global (Wajib Dipatuhi Seluruh Task)
1. **Explicit Supabase Grants:** Semua tabel baru wajib memiliki grant `anon select`, `authenticated CRUD`, `service_role CRUD`.
2. **Zero-Knowledge Password:** Developer tidak tahu password Owner; Owner tidak tahu password Staff.
3. **Mata Uang:** Semua harga disimpan sebagai `bigint` (satuan Rupiah murni, tanpa desimal).
4. **Timezone:** Disimpan dalam UTC (`timestamptz`), dirender dalam WIB (`Asia/Jakarta`).
5. **Xendit Fee:** Biaya transaksi diserap studio (merchant-absorbed) secara default.
