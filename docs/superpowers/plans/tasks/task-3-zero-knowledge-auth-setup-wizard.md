# Task 3: Zero-Knowledge Auth, Setup Wizard & Middleware Guard

> **Path:** `docs/superpowers/plans/tasks/task-3-zero-knowledge-auth-setup-wizard.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅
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

- [x] **Step 1: Tulis Unit Test untuk Sanitasi Safe Redirect**
- [x] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
- [x] **Step 3: Implementasi Logika Safe Redirect, Halaman Auth, dan Middleware**
- [x] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
- [x] **Step 5: Commit Perubahan**

---

## 🏆 Definition of Done (DoD)
Alur auth zero-knowledge berfungsi penuh, route `/setup` terkunci setelah akun owner pertama terbuat, URL redirect tersanitasi aman, dan staf nonaktif terblokir otomatis oleh middleware.
