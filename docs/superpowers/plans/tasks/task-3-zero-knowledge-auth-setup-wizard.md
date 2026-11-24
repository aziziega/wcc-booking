# Task 3: Zero-Knowledge Auth, Setup Wizard & Middleware Guard

> **Path:** `docs/superpowers/plans/tasks/task-3-zero-knowledge-auth-setup-wizard.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Pending  
> **Prerequisites:** Task 1 & Task 2

---

## 🎯 Goal
Membangun alur autentikasi Zero-Knowledge: First-Run Setup Wizard (`/setup`) untuk pembuatan akun Owner pertama secara privat, form login (`/login`) dengan proteksi *safe internal redirect*, aktivasi staf via link sekali pakai (`/join?token=...`), serta Next.js Middleware untuk me-refresh session token dan memblokir staf nonaktif (`is_active = false`).

---

## 📂 Target Files
- **Create:** `src/middleware.ts`
- **Create:** `src/lib/auth/safe-redirect.ts`
- **Create:** `src/app/(auth)/setup/page.tsx`
- **Create:** `src/app/(auth)/login/page.tsx`
- **Create:** `src/app/(auth)/join/page.tsx`
- **Create:** `src/app/actions/auth-actions.ts`
- **Test:** `tests/unit/safe-redirect.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - `safeInternalPath(url: string | null | undefined, fallback?: string) -> string`
  - `setupFirstOwnerAction(formData: FormData) -> Promise<{ success: boolean; error?: string }>`
  - `loginAction(formData: FormData) -> Promise<{ success: boolean; error?: string }>`
  - `joinStaffAction(formData: FormData) -> Promise<{ success: boolean; error?: string }>`

---

## 🧪 Implementation Steps (TDD)

- [ ] **Step 1: Tulis Unit Test untuk Sanitasi Safe Redirect**
Buat file `tests/unit/safe-redirect.test.ts`:
```typescript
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

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/safe-redirect.test.ts
```
*Expected: FAIL (module safe-redirect belum ada).*

- [ ] **Step 3: Implementasi Logika Safe Redirect, Halaman Auth, dan Middleware**
1. Implementasi `src/lib/auth/safe-redirect.ts` (memastikan string diawali `/` dan bukan `//`).
2. Implementasi Server Actions di `src/app/actions/auth-actions.ts`:
   - `setupFirstOwnerAction`: Cek apakah `owner` sudah ada (`count(profiles where role = 'owner') > 0`). Jika sudah ada, throw error/tolak. Jika belum, buat akun Supabase Auth dan insert ke `profiles` dengan role `owner`.
   - `loginAction`: Panggil `supabase.auth.signInWithPassword`. Jika berhasil, cek apakah `profile.is_active === false`. Jika false, panggil `signOut()` dan lempar error "Akun Anda telah dinonaktifkan".
   - `joinStaffAction`: Verifikasi token invite, buat password baru untuk staf, dan update profil jadi aktif.
3. Buat UI halaman:
   - `/setup`: Form nama studio, email owner, password. Terkunci jika owner > 0.
   - `/login`: Form email + password dengan penanganan query `?redirect=`.
   - `/join`: Form penerimaan undangan untuk staf.
4. Implementasi `src/middleware.ts`:
   - Proteksi route: jika mengakses `/dashboard/*`, `/calendar`, `/settings` tanpa session -> redirect ke `/login?redirect=...`.
   - Jika belum ada owner sama sekali di sistem -> redirect ke `/setup`.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/safe-redirect.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add src/ tests/
git commit -m "feat(auth): implement zero-knowledge setup wizard, login with safe redirect, and middleware"
```

---

## 🏆 Definition of Done (DoD)
Alur auth zero-knowledge berfungsi penuh, route `/setup` terkunci setelah akun owner pertama terbuat, URL redirect tersanitasi aman, dan staf nonaktif terblokir otomatis oleh middleware.
