# Task 2: Database Schema & Migration Script

> **Path:** `docs/superpowers/plans/tasks/task-2-database-schema-migration-script.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Pending  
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

- [ ] **Step 1: Tulis Test Verifikasi Integritas Schema & Grants**
Buat file `tests/integration/schema-grants.test.ts`:
```typescript
import { describe, it, expect } from "vitest";
import fs from "fs";

describe("Database Schema Migration File", () => {
  it("contains all 6 tables and mandatory post-Oct 2026 grants", () => {
    const sql = fs.readFileSync("supabase/migrations/20261120000000_initial_schema.sql", "utf-8");
    const requiredTables = ["profiles", "business_info", "packages", "clients", "bookings", "payments"];
    requiredTables.forEach((table) => {
      expect(sql).toContain(`create table public.${table}`);
      expect(sql).toContain(`grant select on public.${table} to anon;`);
      expect(sql).toContain(`grant select, insert, update, delete on public.${table} to authenticated;`);
      expect(sql).toContain(`grant select, insert, update, delete on public.${table} to service_role;`);
    });
    expect(sql).toContain("max_events_per_day");
    expect(sql).toContain("holding_expires_at");
    expect(sql).toContain("is_active");
  });
});
```

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/integration/schema-grants.test.ts
```
*Expected: FAIL (file migrasi belum ada).*

- [ ] **Step 3: Tulis `supabase/migrations/20261120000000_initial_schema.sql` & TypeScript Types**
1. Salin skema resmi dari PRD v5:
   - `profiles`: `id`, `full_name`, `role ('owner', 'admin')`, `avatar_url`, `is_active boolean default true`.
   - `business_info`: `name`, `logo_url`, `phone`, `address`, `max_events_per_day int default 2`.
   - `packages`: `name`, `description`, `price bigint`, `includes text[]`, `is_active boolean default true`.
   - `clients`: `bride_name`, `groom_name`, `phone`, `email`, `bride_instagram`, `groom_instagram`, `wedding_date`, `address`, `notes`, `is_deleted`.
   - `bookings`: `client_id`, `package_id`, `event_date`, `event_time`, `event_type`, `location`, `venue_name`, `pic_name`, `pic_phone`, `content_preferences`, `status`, `total_price`, `dp_amount`, `discount_amount`, `addons jsonb`, `holding_expires_at`.
   - `payments`: `booking_id`, `amount`, `payment_type`, `payment_method`, `source ('manual', 'xendit')`, `proof_url`, `xendit_invoice_id`, `xendit_invoice_url`, `xendit_external_id`, `status ('pending', 'verified', 'rejected', 'expired')`.
2. Tambahkan explicit RLS policies dan fungsi pembantu `public.get_user_role()`.
3. Tambahkan rumus wajib post-Oct 2026 `GRANT` statements untuk setiap tabel.
4. Buat file `src/types/database.ts` yang mendefinisikan interface TypeScript yang sesuai.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/integration/schema-grants.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add supabase/ src/types/ tests/
git commit -m "feat(db): add initial postgresql schema and typescript types"
```

---

## 🏆 Definition of Done (DoD)
File migrasi `20261120000000_initial_schema.sql` siap pakai, verifikasi grants & tabel lolos test, dan `src/types/database.ts` siap diimpor untuk type safety di modul-modul berikutnya.
