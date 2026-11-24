# Task 4: Master Data, Studio Profile & Staff Management

> **Path:** `docs/superpowers/plans/tasks/task-4-master-data-studio-profile-staff.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Pending  
> **Prerequisites:** Task 2 & Task 3

---

## 🎯 Goal
Membangun manajemen paket layanan (CRUD paket untuk Owner), pengelolaan profil & pengaturan studio (nama studio, logo, kapasitas tim `max_events_per_day`), utilitas format mata uang Rupiah (`bigint`), dan manajemen staf (generator link undangan sekali pakai & toggle nonaktifkan akun).

---

## 📂 Target Files
- **Create:** `src/lib/currency.ts` (Format Rupiah & kalkulasi add-on)
- **Create:** `src/app/(admin)/packages/page.tsx`
- **Create:** `src/app/(admin)/settings/page.tsx`
- **Create:** `src/app/actions/package-actions.ts`
- **Create:** `src/app/actions/settings-actions.ts`
- **Create:** `src/components/packages/package-dialog.tsx`
- **Create:** `src/components/settings/staff-invite-modal.tsx`
- **Test:** `tests/unit/package-calculation.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - `formatIDR(amount: bigint | number) -> string`
  - `calculateTotalWithAddons(basePrice: bigint, addons: Array<{ price: bigint }>, discount: bigint) -> bigint`
  - `upsertPackage(data: PackageInput) -> Promise<void>`
  - `generateStaffInviteLink(name: string, email: string) -> Promise<string>`
  - `toggleStaffStatus(userId: string, isActive: boolean) -> Promise<void>`

---

## 🧪 Implementation Steps (TDD)

- [ ] **Step 1: Tulis Test untuk Format Mata Uang & Kalkulasi Add-ons**
Buat file `tests/unit/package-calculation.test.ts`:
```typescript
import { describe, it, expect } from "vitest";
import { formatIDR, calculateTotalWithAddons } from "../../src/lib/currency";

describe("Pricing and Addons Calculation", () => {
  it("formats IDR bigint properly", () => {
    expect(formatIDR(15000000n)).toBe("Rp 15.000.000");
  });
  it("calculates package + addons - discount correctly", () => {
    const total = calculateTotalWithAddons(15000000n, [{ price: 1500000n }], 500000n);
    expect(total).toBe(16000000n);
  });
});
```

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/package-calculation.test.ts
```
*Expected: FAIL (module currency belum ada).*

- [ ] **Step 3: Implementasi Utilitas Currency, CRUD Paket, dan Settings**
1. Implementasi `src/lib/currency.ts` dengan `Intl.NumberFormat('id-ID')`.
2. Implementasi `src/app/actions/package-actions.ts`:
   - Validasi user role: hanya `owner` yang boleh create/edit/delete package.
   - Operasi insert/update/toggle `is_active` pada tabel `packages`.
3. Implementasi `src/app/(admin)/packages/page.tsx`:
   - Grid kartu paket layanan dengan daftar item benefit dan harga.
   - Modal tambah/edit paket.
4. Implementasi `src/app/(admin)/settings/page.tsx`:
   - Tab 1: Profil Studio (Nama Studio, Logo, No. HP, Kapasitas `max_events_per_day`).
   - Tab 2: Tim & Staf (Daftar staf, tombol toggle `is_active`, modal generate 1-time invite link `/join?token=...`).

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/package-calculation.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add src/ tests/
git commit -m "feat(settings): add package management, studio settings, and staff invite generator"
```

---

## 🏆 Definition of Done (DoD)
Paket layanan dapat dikelola oleh Owner, kalkulasi harga add-on dan diskon terverifikasi akurat, profil studio (`max_events_per_day`) dapat diubah, dan link undangan staf dapat dibuat dengan masa berlaku 24 jam.
