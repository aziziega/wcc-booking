# Task 5: Core Booking Management & Interactive Calendar

> **Path:** `docs/superpowers/plans/tasks/task-5-core-booking-management-calendar.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅  
> **Prerequisites:** Task 2, Task 3 & Task 4

---

## 🎯 Goal
Membangun sistem inti booking internal dan kalender bulanan interaktif dengan visual 5 status, engine pencegah tabrakan slot (*slot availability* berbasis `max_events_per_day` dan holding timer), form CRUD booking internal (dengan input diskon manual & add-on), detail booking, serta modal aksi Reschedule Tanggal.

---

## 📂 Target Files
- **Create:** `src/lib/booking-rules.ts` (Aturan ketersediaan slot)
- **Create:** `src/app/(admin)/calendar/page.tsx`
- **Create:** `src/app/(admin)/bookings/page.tsx`
- **Create:** `src/app/(admin)/bookings/new/page.tsx`
- **Create:** `src/app/(admin)/bookings/[id]/page.tsx`
- **Create:** `src/app/actions/booking-actions.ts`
- **Create:** `src/components/calendar/monthly-calendar.tsx`
- **Create:** `src/components/bookings/reschedule-modal.tsx`
- **Test:** `tests/unit/slot-availability.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - `isSlotAvailable(params: { confirmedBookingsCount: number; activeHoldingCount: number; maxEventsPerDay: number }) -> boolean`
  - `createBookingInternal(payload: BookingInput) -> Promise<string>`
  - `rescheduleBooking(bookingId: string, newDate: string) -> Promise<{ success: boolean; error?: string }>`
  - `updateBookingStatus(bookingId: string, newStatus: BookingStatus) -> Promise<void>`

---

## 🧪 Implementation Steps (TDD)

- [ ] **Step 1: Tulis Test untuk Engine Validasi Ketersediaan Slot**
Buat file `tests/unit/slot-availability.test.ts`:
```typescript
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

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/slot-availability.test.ts
```
*Expected: FAIL (module booking-rules belum ada).*

- [ ] **Step 3: Implementasi Kalender, Slot Engine, dan Booking CRUD**
1. Implementasi `src/lib/booking-rules.ts`:
   - Logika menghitung ketersediaan slot tanggal: `confirmed + in_progress + active_holds < max_events_per_day`.
2. Implementasi `src/app/(admin)/calendar/page.tsx`:
   - Grid kalender bulanan dengan navigasi bulan.
   - Penanda warna 5 status: 🟡 Inquiry, 🟢 Confirmed, 🟠 In Progress, 🔵 Done, 🔴 Cancelled.
   - Klik tanggal -> tampilkan popover/drawer daftar acara pada tanggal tersebut.
3. Implementasi `src/app/(admin)/bookings/page.tsx`:
   - Tabel booking dengan filter status, pencarian nama pasangan, dan sorting tanggal.
4. Implementasi `src/app/(admin)/bookings/new/page.tsx`:
   - Form input booking lengkap: Pasangan, paket terpilih, pilihan add-ons, diskon manual, waktu standby, nama & no HP PIC lapangan.
5. Implementasi `src/app/(admin)/bookings/[id]/page.tsx`:
   - Halaman detail booking dengan rincian klien, status pembayaran, tombol ubah status, dan tombol modal **Reschedule Tanggal**.
   - Aksi reschedule memvalidasi ketersediaan tanggal tujuan sebelum mengupdate `event_date`.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/slot-availability.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add src/ tests/
git commit -m "feat(bookings): implement calendar engine, booking crud, and reschedule action"
```

---

## 🏆 Definition of Done (DoD)
Kalender bulanan merender status booking dengan benar, tabrakan slot melebihi kapasitas studio berhasil dicegah, CRUD booking internal berjalan, dan aksi reschedule memvalidasi slot tanggal baru tanpa menghapus histori pembayaran.
