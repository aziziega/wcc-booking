# Task 8: Dashboard Analytics & Business Overview

> **Path:** `docs/superpowers/plans/tasks/task-8-dashboard-analytics-overview.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅  
> **Prerequisites:** Task 5 & Task 6

---

## 🎯 Goal
Membangun dashboard utama analitik bisnis studio WCC: menghitung metrik finansial riil (*verified revenue*, total booking, upcoming events, outstanding balance), visualisasi grafik pendapatan bulanan 6 bulan terakhir menggunakan Recharts (Owner only), serta tabel 5 event pernikahan terdekat lengkap dengan badge status pembayaran.

---

## 📂 Target Files
- **Create:** `src/lib/analytics.ts` (Kalkulasi metrik & agregasi pendapatan)
- **Create:** `src/app/(admin)/dashboard/page.tsx`
- **Create:** `src/components/dashboard/stat-card.tsx`
- **Create:** `src/components/dashboard/revenue-chart.tsx`
- **Create:** `src/components/dashboard/upcoming-events-table.tsx`
- **Test:** `tests/unit/revenue-analytics.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - `calculateDashboardMetrics(payments: PaymentRecord[], totalBookingsCount: number) -> DashboardMetrics`
  - `getMonthlyRevenueData(monthsCount: number) -> Promise<RevenueChartPoint[]>`
  - Komponen visual dashboard responsive dengan Recharts.

---

## 🧪 Implementation Steps (TDD)

- [ ] **Step 1: Tulis Unit Test untuk Kalkulasi Metrik Finansial**
Buat file `tests/unit/revenue-analytics.test.ts`:
```typescript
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

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/revenue-analytics.test.ts
```
*Expected: FAIL (module analytics belum ada).*

- [ ] **Step 3: Implementasi Agregator Metrik, Recharts, dan Halaman Dashboard**
1. Implementasi `src/lib/analytics.ts`:
   - Fungsi menghitung total revenue murni dari payment dengan `status = 'verified'`.
   - Fungsi agregasi pendapatan per bulan untuk 6 bulan terakhir.
2. Implementasi `src/components/dashboard/stat-card.tsx`:
   - Kartu metrik estetik dengan icon Lucide (Total Booking, Total Pendapatan, Event Mendatang, Sisa Tagihan Tertunda).
3. Implementasi `src/components/dashboard/revenue-chart.tsx`:
   - Komponen grafik batang Recharts (ResponsiveContainer, BarChart, Tooltip Rupiah).
   - Ditampilkan khusus untuk role `owner` (disembunyikan untuk staf/admin).
4. Implementasi `src/components/dashboard/upcoming-events-table.tsx`:
   - Tabel ringkas menampilkan 5 event pernikahan terdekat, nama pengantin, lokasi, dan badge status pembayaran (Lunas / DP / Belum Bayar).
5. Implementasi `src/app/(admin)/dashboard/page.tsx` menyatukan seluruh komponen tersebut.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/revenue-analytics.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add src/ tests/
git commit -m "feat(dashboard): implement verified revenue metrics, recharts visualization, and upcoming events list"
```

---

## 🏆 Definition of Done (DoD)
Dashboard menampilkan total pendapatan yang dihitung akurat dari pembayaran terverifikasi, grafik pendapatan bulanan tampil dinamis untuk Owner, dan tabel event mendatang memberikan visibilitas operasional harian.
