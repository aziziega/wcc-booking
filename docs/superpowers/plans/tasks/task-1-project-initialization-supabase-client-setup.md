# Task 1: Project Initialization & Supabase Client Setup

> **Path:** `docs/superpowers/plans/tasks/task-1-project-initialization-supabase-client-setup.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Pending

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

- [ ] **Step 1: Tulis Failing Test untuk Validasi Environment Variables**
Buat file `tests/unit/env.test.ts`:
```typescript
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

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/env.test.ts
```
*Expected: FAIL (module `../../src/lib/env` not found).*

- [ ] **Step 3: Implementasi Next.js Scaffold, Zod Env, dan Supabase SSR Clients**
1. Inisialisasi struktur Next.js App Router dengan dependencies:
   `npm install @supabase/ssr @supabase/supabase-js zod lucide-react clsx tailwind-merge`
   `npm install -D vitest @types/node typescript tailwindcss`
2. Implementasi `src/lib/env.ts`:
   Gunakan Zod schema untuk memvalidasi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `XENDIT_SECRET_KEY`, `XENDIT_CALLBACK_TOKEN`, `NEXT_PUBLIC_APP_URL`.
3. Implementasi `src/lib/supabase/client.ts` menggunakan `createBrowserClient` dari `@supabase/ssr`.
4. Implementasi `src/lib/supabase/server.ts` menggunakan `createServerClient` dan Next.js `cookies()`.
5. Implementasi `src/lib/supabase/admin.ts` menggunakan `createClient` bawaan `@supabase/supabase-js` dengan `SUPABASE_SERVICE_ROLE_KEY`.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/env.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add .
git commit -m "feat: initialize project scaffolding and supabase ssr clients"
```

---

## 🏆 Definition of Done (DoD)
Aplikasi Next.js ter-scaffold dengan bersih, test `tests/unit/env.test.ts` lolos 100%, file `.env.example` terdokumentasi, dan helper Supabase SSR siap diimpor oleh task berikutnya.
