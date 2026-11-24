# Task 4: Master Data, Studio Profile & Staff Management

> **Path:** `docs/superpowers/plans/tasks/task-4-master-data-studio-profile-staff.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅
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

- [x] **Step 1: Tulis Test untuk Format Mata Uang & Kalkulasi Add-ons**
- [x] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
- [x] **Step 3: Implementasi Utilitas Currency, CRUD Paket, dan Settings**
- [x] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
- [x] **Step 5: Commit Perubahan**

---

## 🏆 Definition of Done (DoD)
Paket layanan dapat dikelola oleh Owner, kalkulasi harga add-on dan diskon terverifikasi akurat, profil studio (`max_events_per_day`) dapat diubah, dan link undangan staf dapat dibuat dengan masa berlaku 24 jam.
