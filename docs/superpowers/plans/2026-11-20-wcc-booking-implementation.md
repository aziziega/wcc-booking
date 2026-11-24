# WCC Booking Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun internal management tool dan public booking stepper wizard untuk Wedding Content Creator (WCC) dengan Next.js App Router, Supabase (PostgreSQL + Auth + Storage), Tailwind CSS, dan Xendit Invoice API.

**Architecture:** Next.js 15+ App Router bertindak sebagai fullstack application dengan server & client components, didukung `@supabase/ssr` untuk autentikasi zero-knowledge dan PostgreSQL RLS. Pembayaran ditangani secara dual-mode (Xendit Invoice v2 untuk otomatisasi DP/pelunasan + input manual bukti transfer), dilengkapi public stepper wizard 3-langkah untuk lead booking calon pengantin.

**Tech Stack:** Next.js 15+ (App Router), TypeScript, Tailwind CSS v4, shadcn/ui, TanStack React Query, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), Xendit Invoice API v2, date-fns, Recharts, React Hook Form + Zod, Lucide React.

**Spec:** [docs/superpowers/specs/2026-11-18-wcc-booking-design.md](file:///D:/project/wcc-booking/docs/superpowers/specs/2026-11-18-wcc-booking-design.md)

---

## Global Constraints

- Semua tabel baru wajib memiliki explicit GRANT statements (post-Oct 2026 Supabase rule: anon select, authenticated CRUD, service_role CRUD).
- Zero-Knowledge Auth: Developer tidak boleh mengetahui password Owner; Owner tidak boleh mengetahui password Staff.
- Harga IDR disimpan sebagai `bigint` tanpa desimal (satuan Rupiah murni).
- Semua timestamp disimpan sebagai `timestamptz` (UTC) dan dirender di frontend dalam WIB (`Asia/Jakarta`).
- Biaya admin Xendit diserap oleh merchant (studio) secara default.
- Soft delete pattern: `is_deleted = true` untuk clients, status `cancelled` untuk bookings.

## Review Focus

1. **Race Condition Slot Holding:** Dua calon pengantin checkout tanggal yang sama secara bersamaan -> Sistem harus mengunci slot selama 30 menit saat invoice dibuat (`holding_expires_at`) dan mengecek batas `max_events_per_day`.
2. **Xendit Webhook Idempotency & Replay:** Xendit me-retry webhook hingga 6x -> Sistem tidak boleh memproses ulang payment yang sudah `verified`.
3. **Setup Wizard Lockout:** Upaya mengakses `/setup` saat sudah ada user ber-role `owner` -> Wajib diblokir dan di-redirect ke `/login`.
4. **Deactivated Staff Authentication:** Akun staff dengan `is_active = false` mencoba login -> Wajib di-reject oleh middleware / auth callback.
5. **Open Redirect Vulnerability:** Parameter `?redirect=` berisi URL eksternal (misal `//attacker.com`) -> Wajib disanitasi menggunakan `safeInternalPath()` (hanya menerima path diawali `/`).

---

### Task 1: Project Initialization & Supabase Client Setup

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `src/lib/supabase/admin.ts` (service_role client)
- Create: `src/lib/env.ts` (Zod validation for env vars)
- Create: `.env.example`, `.env.local`
- Test: `tests/unit/env.test.ts`

**Interfaces:**
- Produces: `createBrowserClient() -> SupabaseClient`
- Produces: `createServerClient() -> Promise<SupabaseClient>`
- Produces: `createAdminClient() -> SupabaseClient` (bypasses RLS)
- Produces: `env` object validated via Zod

- [ ] **Step 1: Write test for environment variable validator**
```typescript
// tests/unit/env.test.ts
import { describe, it, expect } from "vitest";
import { validateEnv } from "../../src/lib/env";

describe("Environment Validation", () => {
  it("fails when NEXT_PUBLIC_SUPABASE_URL is missing", () => {
    expect(() => validateEnv({})).toThrow();
  });
  it("passes when all required variables exist", () => {
    const valid = validateEnv({
      NEXT_PUBLIC_SUPABASE_URL: "https://test.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
      SUPABASE_SERVICE_ROLE_KEY: "service-key",
      XENDIT_SECRET_KEY: "xnd_development_test",
      XENDIT_CALLBACK_TOKEN: "callback-token",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    });
    expect(valid.NEXT_PUBLIC_APP_URL).toBe("http://localhost:3000");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/env.test.ts`
Expected: FAIL (files and functions not found)

- [ ] **Step 3: Scaffold Next.js project and implement Supabase SSR helpers**
Implement Next.js 15+ App router, install `@supabase/ssr`, `@supabase/supabase-js`, `zod`, `vitest`.
Configure `src/lib/env.ts` with Zod schema.
Configure `src/lib/supabase/client.ts`, `server.ts`, `admin.ts`.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/env.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add .
git commit -m "feat: initialize project scaffolding and supabase ssr clients"
```

---

### Task 2: Database Schema & Migration Script

**Files:**
- Create: `supabase/migrations/20261120000000_initial_schema.sql`
- Create: `src/types/database.ts`
- Test: `tests/integration/schema-grants.test.ts`

**Interfaces:**
- Produces: Full SQL migration file with RLS, helper functions, and mandatory post-Oct 2026 grants.
- Produces: TypeScript types for `Profiles`, `BusinessInfo`, `Packages`, `Clients`, `Bookings`, `Payments`.

- [ ] **Step 1: Write verification test for migration schema integrity**
```typescript
// tests/integration/schema-grants.test.ts
import { describe, it, expect } from "vitest";
import fs from "fs";

describe("Database Schema Migration File", () => {
  it("contains all 6 tables and mandatory grants", () => {
    const sql = fs.readFileSync("supabase/migrations/20261120000000_initial_schema.sql", "utf-8");
    const requiredTables = ["profiles", "business_info", "packages", "clients", "bookings", "payments"];
    requiredTables.forEach((table) => {
      expect(sql).toContain(`create table public.${table}`);
      expect(sql).toContain(`grant select on public.${table} to anon;`);
      expect(sql).toContain(`grant select, insert, update, delete on public.${table} to authenticated;`);
    });
    expect(sql).toContain("max_events_per_day");
    expect(sql).toContain("holding_expires_at");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/integration/schema-grants.test.ts`
Expected: FAIL (file not found)

- [ ] **Step 3: Implement `20261120000000_initial_schema.sql` and `src/types/database.ts`**
Copy exact schema from PRD v5 including:
- Profiles (with `is_active boolean default true`)
- Business info (with `max_events_per_day int default 2`)
- Packages, Clients (with social media handles), Bookings (with add-ons, discounts, holding_expires_at), Payments (dual-mode).
- Explicit post-Oct 2026 Grants & RLS policies.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/integration/schema-grants.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add supabase/ src/types/ tests/
git commit -m "feat(db): add initial postgresql schema and typescript types"
```

---

### Task 3: Zero-Knowledge Auth, Setup Wizard & Middleware Guard

**Files:**
- Create: `src/middleware.ts`
- Create: `src/lib/auth/safe-redirect.ts`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/setup/page.tsx`
- Create: `src/app/(auth)/join/page.tsx`
- Create: `src/app/actions/auth-actions.ts`
- Test: `tests/unit/safe-redirect.test.ts`
- Test: `tests/unit/setup-lockout.test.ts`

**Interfaces:**
- Produces: `safeInternalPath(url: string | null | undefined, fallback?: string) -> string`
- Produces: `setupOwnerAction(formData: FormData) -> Promise<{ success: boolean; error?: string }>`
- Produces: `loginAction(formData: FormData) -> Promise<{ success: boolean; error?: string }>`
- Produces: `joinStaffAction(formData: FormData) -> Promise<{ success: boolean; error?: string }>`

- [ ] **Step 1: Write test for safe redirect and setup lockout logic**
```typescript
// tests/unit/safe-redirect.test.ts
import { describe, it, expect } from "vitest";
import { safeInternalPath } from "../../src/lib/auth/safe-redirect";

describe("Safe Internal Redirect", () => {
  it("allows clean relative internal paths", () => {
    expect(safeInternalPath("/dashboard")).toBe("/dashboard");
    expect(safeInternalPath("/bookings?status=confirmed")).toBe("/bookings?status=confirmed");
  });
  it("rejects protocol-relative and external URLs", () => {
    expect(safeInternalPath("//evil.com")).toBe("/dashboard");
    expect(safeInternalPath("https://malicious.com")).toBe("/dashboard");
    expect(safeInternalPath("javascript:alert(1)")).toBe("/dashboard");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/safe-redirect.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement safe redirect, middleware session guard, `/setup`, `/login`, and `/join`**
Implement `src/lib/auth/safe-redirect.ts`.
In `middleware.ts`:
- Check if owner exists: if 0 owners and route is not `/setup`, redirect to `/setup`.
- If owners > 0 and route is `/setup`, redirect to `/login`.
- If unauthenticated and accessing `/dashboard/*`, `/bookings/*`, `/calendar`, `/settings`, redirect to `/login?redirect=...`.
- If staff `is_active === false`, clear session and return error message.
Implement `setup/page.tsx`, `login/page.tsx`, `join/page.tsx`.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/safe-redirect.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/ tests/
git commit -m "feat(auth): add zero-knowledge setup wizard, login with safe redirect, and middleware"
```

---

### Task 4: Master Data, Studio Profile & Staff Management

**Files:**
- Create: `src/app/(admin)/settings/page.tsx`
- Create: `src/app/(admin)/packages/page.tsx`
- Create: `src/app/actions/settings-actions.ts`
- Create: `src/app/actions/package-actions.ts`
- Create: `src/components/settings/staff-invite-modal.tsx`
- Create: `src/components/settings/business-info-form.tsx`
- Create: `src/components/packages/package-dialog.tsx`
- Test: `tests/unit/package-calculation.test.ts`

**Interfaces:**
- Produces: `upsertPackage(data: PackageInput) -> Promise<Package>`
- Produces: `togglePackageStatus(id: string, isActive: boolean) -> Promise<void>`
- Produces: `generateStaffInviteLink(name: string, email: string) -> Promise<string>`
- Produces: `deactivateStaff(userId: string) -> Promise<void>`

- [ ] **Step 1: Write unit test for package pricing & active filtering**
```typescript
// tests/unit/package-calculation.test.ts
import { describe, it, expect } from "vitest";
import { formatIDR, calculateTotalWithAddons } from "../../src/lib/currency";

describe("Pricing and Addons Calculation", () => {
  it("formats IDR bigint properly", () => {
    expect(formatIDR(15000000n)).toBe("Rp 15.000.000");
  });
  it("calculates package + addons - discount correctly", () => {
    const total = calculateTotalWithAddons(15000000n, [{ name: "Drone", price: 1500000n }], 500000n);
    expect(total).toBe(16000000n);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/package-calculation.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement package CRUD, staff management, currency helpers, and business settings**
Implement `src/lib/currency.ts` (`formatIDR`, `calculateTotalWithAddons`).
Implement `/packages/page.tsx` with dialog to create/edit packages (Owner only).
Implement `/settings/page.tsx` with Studio Profile, `max_events_per_day` adjustment, and Staff Management (invite 1-time link generator + toggle `is_active`).

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/package-calculation.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/ tests/
git commit -m "feat(settings): add package management, business info, and staff invite generator"
```

---

### Task 5: Core Booking Management & Interactive Calendar

**Files:**
- Create: `src/app/(admin)/calendar/page.tsx`
- Create: `src/app/(admin)/bookings/page.tsx`
- Create: `src/app/(admin)/bookings/new/page.tsx`
- Create: `src/app/(admin)/bookings/[id]/page.tsx`
- Create: `src/app/actions/booking-actions.ts`
- Create: `src/components/calendar/monthly-calendar.tsx`
- Create: `src/components/bookings/reschedule-modal.tsx`
- Test: `tests/unit/slot-availability.test.ts`

**Interfaces:**
- Produces: `checkDateAvailability(date: string) -> Promise<{ available: boolean; remainingSlots: number }>`
- Produces: `createBookingInternal(payload: BookingInput) -> Promise<string>`
- Produces: `rescheduleBooking(bookingId: string, newDate: string) -> Promise<{ success: boolean; error?: string }>`
- Produces: `updateBookingStatus(bookingId: string, newStatus: BookingStatus) -> Promise<void>`

- [ ] **Step 1: Write unit test for slot availability calculation**
```typescript
// tests/unit/slot-availability.test.ts
import { describe, it, expect } from "vitest";
import { isSlotAvailable } from "../../src/lib/booking-rules";

describe("Slot Availability Engine", () => {
  it("allows booking if active bookings are less than max_events_per_day", () => {
    const available = isSlotAvailable({
      confirmedBookingsCount: 1,
      activeHoldingCount: 0,
      maxEventsPerDay: 2,
    });
    expect(available).toBe(true);
  });
  it("blocks booking if slots are full (confirmed + active hold)", () => {
    const available = isSlotAvailable({
      confirmedBookingsCount: 1,
      activeHoldingCount: 1,
      maxEventsPerDay: 2,
    });
    expect(available).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/slot-availability.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement calendar engine, slot checking, and booking CRUD**
Implement `src/lib/booking-rules.ts`.
Implement `/calendar/page.tsx` with monthly visual legend (🟡 inquiry, 🟢 confirmed, 🟠 in_progress, 🔵 done, 🔴 cancelled).
Implement `/bookings/page.tsx` with search and filters.
Implement `/bookings/[id]/page.tsx` with client details, payment records list, reschedule button, and status switcher.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/slot-availability.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/ tests/
git commit -m "feat(bookings): add monthly calendar, booking crud, and reschedule workflow"
```

---

### Task 6: Xendit Payment Gateway Integration & Webhook Handler

**Files:**
- Create: `src/lib/xendit.ts` (API client for Xendit v2)
- Create: `src/app/api/xendit/create-invoice/route.ts`
- Create: `src/app/api/xendit/webhook/route.ts`
- Create: `src/app/actions/payment-actions.ts`
- Create: `src/components/payments/manual-payment-dialog.tsx`
- Test: `tests/unit/xendit-webhook.test.ts`

**Interfaces:**
- Consumes: `XENDIT_SECRET_KEY`, `XENDIT_CALLBACK_TOKEN`
- Produces: `createXenditInvoice(params: InvoiceParams) -> Promise<{ id: string; invoiceUrl: string }>`
- Produces: `POST /api/xendit/webhook` handler verifying `x-callback-token` and idempotency.
- Produces: `recordManualPayment(payload: ManualPaymentInput) -> Promise<void>`

- [ ] **Step 1: Write test for Xendit webhook security verification & idempotency**
```typescript
// tests/unit/xendit-webhook.test.ts
import { describe, it, expect } from "vitest";
import { verifyWebhookToken, shouldProcessWebhook } from "../../src/lib/xendit";

describe("Xendit Webhook Security", () => {
  it("rejects webhook if x-callback-token does not match", () => {
    const isValid = verifyWebhookToken("invalid-token", "correct-secret-token");
    expect(isValid).toBe(false);
  });
  it("accepts valid token", () => {
    const isValid = verifyWebhookToken("correct-secret-token", "correct-secret-token");
    expect(isValid).toBe(true);
  });
  it("skips processing if payment is already verified (idempotency)", () => {
    const shouldProcess = shouldProcessWebhook("verified", "PAID");
    expect(shouldProcess).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/xendit-webhook.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement Xendit invoice creation and webhook verification**
Implement `src/lib/xendit.ts` with Basic Auth encoder and verification utilities.
Implement `POST /api/xendit/create-invoice`: creates Xendit invoice for either DP or Pelunasan (sisa tagihan).
Implement `POST /api/xendit/webhook`: verifies token header, checks payment status, updates Supabase `payments` to `verified` and `bookings` to `confirmed`.
Implement manual payment dialog with Supabase Storage upload for proof image.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/xendit-webhook.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/ tests/
git commit -m "feat(payments): integrate xendit invoice v2, secure webhook handler, and manual payment"
```

---

### Task 7: Public Booking Stepper Wizard (`/booking`)

**Files:**
- Create: `src/app/booking/page.tsx`
- Create: `src/app/booking/success/page.tsx`
- Create: `src/components/public-booking/booking-stepper.tsx`
- Create: `src/components/public-booking/step-one-date-package.tsx`
- Create: `src/components/public-booking/step-two-couple-details.tsx`
- Create: `src/components/public-booking/step-three-payment-summary.tsx`
- Create: `src/app/actions/public-booking-actions.ts`
- Test: `tests/unit/public-booking-validation.test.ts`

**Interfaces:**
- Produces: `submitPublicBooking(data: PublicBookingFormValues) -> Promise<{ bookingId: string; invoiceUrl: string }>`
- Produces: Mobile-friendly multi-step stepper UI with 30-min slot hold and non-refundable legal checkbox.

- [ ] **Step 1: Write test for public booking Zod validation schema**
```typescript
// tests/unit/public-booking-validation.test.ts
import { describe, it, expect } from "vitest";
import { publicBookingSchema } from "../../src/lib/schemas/public-booking";

describe("Public Booking Form Validation", () => {
  it("requires bride and groom names, valid phone, and legal agreement", () => {
    const result = publicBookingSchema.safeParse({
      brideName: "Tari",
      groomName: "Fauzi",
      phone: "081234567890",
      eventDate: "2026-12-12",
      packageId: "some-uuid",
      legalAgreed: true,
    });
    expect(result.success).toBe(true);
  });
  it("fails if legal agreement checkbox is unchecked", () => {
    const result = publicBookingSchema.safeParse({
      brideName: "Tari",
      groomName: "Fauzi",
      phone: "081234567890",
      eventDate: "2026-12-12",
      packageId: "some-uuid",
      legalAgreed: false,
    });
    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/public-booking-validation.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement 3-Step Public Stepper Form & Success Page**
Implement `src/lib/schemas/public-booking.ts`.
Implement `step-one-date-package.tsx`: date availability check, event type chips, package cards.
Implement `step-two-couple-details.tsx`: couple names, WA, IG/TikTok handles, venue, standby time, PIC/WO emergency contact.
Implement `step-three-payment-summary.tsx`: price breakdown, DP calculation, 30-min slot holding lock, legal non-refundable checkbox, trigger Xendit invoice.
Implement `/booking/success/page.tsx`: confirmation receipt & WhatsApp button.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/public-booking-validation.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/ tests/
git commit -m "feat(public): implement 3-step booking stepper wizard and success confirmation page"
```

---

### Task 8: Dashboard Analytics & Business Overview

**Files:**
- Create: `src/app/(admin)/dashboard/page.tsx`
- Create: `src/components/dashboard/stat-card.tsx`
- Create: `src/components/dashboard/revenue-chart.tsx`
- Create: `src/components/dashboard/upcoming-events-table.tsx`
- Create: `src/lib/analytics.ts`
- Test: `tests/unit/revenue-analytics.test.ts`

**Interfaces:**
- Produces: `getDashboardStats() -> Promise<DashboardMetrics>`
- Produces: `getMonthlyRevenue(monthsCount: number) -> Promise<RevenueChartPoint[]>`

- [ ] **Step 1: Write test for dashboard metrics calculation**
```typescript
// tests/unit/revenue-analytics.test.ts
import { describe, it, expect } from "vitest";
import { calculateDashboardMetrics } from "../../src/lib/analytics";

describe("Dashboard Analytics Engine", () => {
  it("calculates revenue strictly from verified payments only", () => {
    const payments = [
      { amount: 2000000n, status: "verified" },
      { amount: 13000000n, status: "pending" },
      { amount: 5000000n, status: "verified" },
    ];
    const metrics = calculateDashboardMetrics(payments, 3);
    expect(metrics.totalRevenue).toBe(7000000n);
    expect(metrics.totalBookings).toBe(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx vitest run tests/unit/revenue-analytics.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement analytics engine, Recharts revenue chart, and dashboard overview**
Implement `src/lib/analytics.ts`.
Implement `revenue-chart.tsx` using Recharts displaying 6-month historical verified revenue (Owner only).
Implement `/dashboard/page.tsx` with total bookings, verified revenue, upcoming events count, and 5 nearest upcoming events.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx vitest run tests/unit/revenue-analytics.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add src/ tests/
git commit -m "feat(dashboard): add revenue metrics calculation, recharts visualization, and upcoming events"
```

---

### Task 9: End-to-End Verification & Production Readiness Audit

**Files:**
- Create: `tests/e2e/booking-lifecycle.test.ts`
- Create: `docs/handover-guide.md`

- [ ] **Step 1: Write full lifecycle verification test**
Simulate complete flow:
1. Public client submits `/booking` -> booking created as `inquiry`, Xendit invoice generated.
2. Webhook triggers `PAID` -> payment becomes `verified`, booking becomes `confirmed`.
3. Admin views booking on `/calendar` -> reschedules to valid date.
4. Admin triggers "Invoice Pelunasan" -> creates remaining balance invoice.
5. Final payment paid -> booking ready for `in_progress` -> `done`.

- [ ] **Step 2: Run full test suite across the application**
Run: `npm run test` or `npx vitest run`
Expected: 100% tests PASS across all modules.

- [ ] **Step 3: Build verification**
Run: `npm run build`
Expected: Next.js production build exits with code 0 without type or lint errors.

- [ ] **Step 4: Write handover documentation**
Write `docs/handover-guide.md` explaining First-Run Setup Wizard, Xendit Webhook setup, and 3-branch Vercel deployment.

- [ ] **Step 5: Commit**
```bash
git add docs/ tests/
git commit -m "docs: finalize handover guide and full test suite verification"
```
