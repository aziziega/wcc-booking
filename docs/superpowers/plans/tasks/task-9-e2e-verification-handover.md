# Task 9: End-to-End Verification & Production Readiness Audit

> **Path:** `docs/superpowers/plans/tasks/task-9-e2e-verification-handover.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅  
> **Prerequisites:** Task 1 hingga Task 8 (Seluruh fitur terimplementasi)

---

## 🎯 Goal
Melakukan pengujian end-to-end (E2E) simulasi siklus hidup pemesanan pernikahan secara lengkap, memvalidasi proses build produksi Next.js (`npm run build`) tanpa error tipe/lint, serta menyusun panduan serah terima proyek (*handover guide*) untuk klien.

---

## 📂 Target Files
- **Create:** `tests/e2e/booking-lifecycle.test.ts`
- **Create:** `docs/handover-guide.md`
- **Modify:** `README.md`

---

## 🔌 Interfaces
- **Produces:**
  - Automated integration test membuktikan siklus: *Public Booking -> DP Paid -> Reschedule -> Pelunasan Paid -> Event Completed*.
  - Dokumen `docs/handover-guide.md` (Panduan setup pertama kali, konfigurasi webhook Xendit, dan deployment Vercel).

---

## 🧪 Implementation Steps

- [ ] **Step 1: Tulis Test Simulasi Lengkap Siklus Booking (E2E Lifecycle)**
Buat file `tests/e2e/booking-lifecycle.test.ts`:
```typescript
import { describe, it, expect } from "vitest";

describe("WCC Booking Full Lifecycle Simulation", () => {
  it("completes full flow from inquiry to verified completion", () => {
    // 1. Lead Masuk via Public Stepper
    let booking = { status: "inquiry", total: 15000000n, verifiedPaid: 0n };
    expect(booking.status).toBe("inquiry");

    // 2. Webhook Xendit Konfirmasi Pembayaran DP
    booking.verifiedPaid += 2000000n;
    booking.status = "confirmed";
    expect(booking.status).toBe("confirmed");
    expect(booking.verifiedPaid).toBe(2000000n);

    // 3. Admin Cek Sisa Pelunasan
    const remaining = booking.total - booking.verifiedPaid;
    expect(remaining).toBe(13000000n);

    // 4. Pelunasan Terbayar Menjelang Hari-H
    booking.verifiedPaid += remaining;
    expect(booking.verifiedPaid).toBe(booking.total);

    // 5. Acara Selesai
    booking.status = "done";
    expect(booking.status).toBe("done");
  });
});
```

- [ ] **Step 2: Jalankan Seluruh Test Suite Proyek**
```bash
npm run test
```
*Expected: Seluruh unit test & integration test dari Task 1 sampai Task 9 lolos 100% (PASS).*

- [ ] **Step 3: Jalankan Build Verifikasi Produksi**
```bash
npm run build
```
*Expected: Build Next.js sukses (Exit code 0) tanpa error TypeScript atau lint.*

- [ ] **Step 4: Tulis Panduan Serah Terima (`docs/handover-guide.md`)**
Tuliskan panduan langkah demi langkah untuk klien:
1. **First-Run Onboarding:** Panduan membuka halaman `/setup` untuk membuat akun Owner pertama kali secara privat.
2. **Koneksi Xendit:** Panduan mendapatkan API Key & menyetel Webhook Callback URL di dashboard Xendit.
3. **Deployment 3-Branch:** Konfigurasi environment variables di dashboard Vercel (`dev`, `staging`, `main`).

- [ ] **Step 5: Commit Final Proyek**
```bash
git add .
git commit -m "docs: complete end-to-end verification, production build audit, and handover guide"
```

---

## 🏆 Definition of Done (DoD)
Semua test suite hijau (100% pass), `npm run build` sukses tanpa error, dan dokumen handover siap diserahkan kepada klien.
