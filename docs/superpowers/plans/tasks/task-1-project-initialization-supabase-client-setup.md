# Task 1: Project Initialization & Supabase Client Setup

> **Path:** `docs/superpowers/plans/tasks/task-1-project-initialization-supabase-client-setup.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅

---

## 🎯 Goal
Menginisialisasi proyek Next.js 15+ App Router dengan TypeScript, Tailwind CSS, shadcn/ui base, testing runner Vitest, dan konfigurasi Supabase SSR client helper dengan validasi environment variables menggunakan Zod.

---

## 📂 Target Files
- **Create:** `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- **Create:** `src/lib/env.ts` (Zod validator untuk environment variables)
- **Create:** `src/lib/supabase/client.ts` (Browser Client)
- **Create:** `src/lib/supabase/server.ts` (Server Client cookie-based)
- **Create:** `src/lib/supabase/admin.ts` (Service Role Client untuk bypass RLS pada background worker/webhook)
- **Create:** `src/lib/supabase/middleware.ts` (Middleware session refresher)
- **Create:** `.env.example`, `.env.local`
- **Test:** `tests/unit/env.test.ts`

---

## 🔌 Interfaces
- **Produces:**
  - `validateEnv(env: Record<string, any>) -> EnvConfig`
  - `createBrowserClient() -> SupabaseClient`
  - `createServerClient() -> Promise<SupabaseClient>`
  - `createAdminClient() -> SupabaseClient`

---

## 🧪 Implementation Steps (TDD)

- [x] **Step 1: Tulis Failing Test untuk Validasi Environment Variables**
- [x] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
- [x] **Step 3: Implementasi Next.js Scaffold, Zod Env, dan Supabase SSR Clients**
- [x] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
- [x] **Step 5: Commit Perubahan**

---

## 🏆 Definition of Done (DoD)
Aplikasi Next.js ter-scaffold dengan bersih, test `tests/unit/env.test.ts` lolos 100%, file `.env.example` terdokumentasi, dan helper Supabase SSR siap diimpor oleh task berikutnya.
