# Task 7: Public Booking Stepper Wizard (/booking)

> **Path:** `docs/superpowers/plans/tasks/task-7-public-booking-stepper-wizard.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅  
> **Prerequisites:** Task 5 & Task 6

---

## 🎯 Goal
Membangun halaman publik booking multi-step (*stepper wizard*) di `/booking` yang ramah perangkat seluler (untuk ditaruh di bio Instagram/chat WA), dilengkapi mekanisme slot holding 30 menit, auto-save leads, klausul hukum persetujuan DP non-refundable, integrasi checkout pembayaran DP via Xendit, serta halaman konfirmasi sukses (`/booking/success`).

---

## 📂 Target Files
- **Create:** `src/lib/schemas/public-booking.ts` (Zod validation schema)
- **Create:** `src/app/booking/page.tsx`
- **Create:** `src/app/booking/success/page.tsx`
- **Create:** `src/components/public-booking/booking-stepper.tsx`
- **Create:** `src/components/public-booking/step-one-date-package.tsx`
- **Create:** `src/components/public-booking/step-two-couple-details.tsx`
- **Create:** `src/components/public-booking/step-three-payment-summary.tsx`
- **Create:** `src/app/actions/public-booking-actions.ts`
- **Test:** `tests/unit/public-booking-validation.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - `publicBookingSchema` (Zod schema)
  - `submitPublicBooking(data: PublicBookingFormValues) -> Promise<{ bookingId: string; invoiceUrl: string }>`
  - Route publik `/booking` dan `/booking/success`

---

## 🧪 Implementation Steps (TDD)

- [ ] **Step 1: Tulis Unit Test untuk Validasi Form Stepper Publik**
Buat file `tests/unit/public-booking-validation.test.ts`:
```typescript
import { describe, it, expect } from "vitest";
import { publicBookingSchema } from "../../src/lib/schemas/public-booking";

describe("Public Booking Form Validation", () => {
  it("requires bride and groom names, valid phone, and legal agreement", () => {
    const result = publicBookingSchema.safeParse({
      brideName: "Tari",
      groomName: "Fauzi",
      phone: "081234567890",
      eventDate: "2026-12-12",
      packageId: "b017f85e-65f6-492e-a342-99bb99dd99aa",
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
      packageId: "b017f85e-65f6-492e-a342-99bb99dd99aa",
      legalAgreed: false,
    });
    expect(result.success).toBe(false);
  });
});
```

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/public-booking-validation.test.ts
```
*Expected: FAIL (schema belum ada).*

- [ ] **Step 3: Implementasi 3-Step Stepper UI dan Server Action**
1. Implementasi `src/lib/schemas/public-booking.ts` dengan Zod.
2. Buat komponen stepper `booking-stepper.tsx`:
   - Indikator progres bar visual (Langkah 1 -> Langkah 2 -> Langkah 3).
3. Buat `step-one-date-package.tsx`:
   - Kalender pemilih tanggal wedding dengan indikator ketersediaan slot.
   - Pilihan rangkaian acara (Akad, Resepsi, Lamaran, Full Day).
   - Tampilan kartu paket layanan estetik dengan rincian benefit.
4. Buat `step-two-couple-details.tsx`:
   - Input nama pengantin wanita & pria, no. WhatsApp, akun Instagram/TikTok.
   - Venue acara, kota, jam standby tim WCC, serta nama & no. HP PIC/WO lapangan.
   - Preferensi konten (tone video, lagu favorit).
5. Buat `step-three-payment-summary.tsx`:
   - Rincian ringkasan pesanan & kalkulasi nominal DP.
   - Checkbox wajib klausul hukum: *"Uang muka (DP) bersifat non-refundable dan mengikat jadwal."*
   - Tombol **"Bayar DP Sekarang"**.
6. Implementasi `submitPublicBooking` di `public-booking-actions.ts`:
   - Simpan data ke `clients` dan buat record di `bookings` dengan status `inquiry` dan `holding_expires_at = now() + interval '30 minutes'`.
   - Panggil Xendit Invoice API untuk nominal DP.
   - Kembalikan `invoiceUrl` untuk di-redirect ke halaman bayar Xendit.
7. Buat `/booking/success/page.tsx` dengan tanda terima digital & tombol WhatsApp ke studio.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/public-booking-validation.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add src/ tests/
git commit -m "feat(public): implement 3-step public booking stepper wizard and success confirmation screen"
```

---

## 🏆 Definition of Done (DoD)
Form publik `/booking` berjalan responsif di HP, data otomatis tersimpan sebagai lead `inquiry`, slot tanggal terkunci selama 30 menit saat invoice DP aktif, dan redirect pembayaran Xendit berfungsi mulus.
