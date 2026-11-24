# CLAUDE.md / AGENTS.md — Agent Protocol & Guardrails

> Panduan operasional wajib bagi AI coding agent saat bekerja di repositori `wcc-booking`.

---

## 🛠️ Perintah Pengembangan Penting

```bash
# Menjalankan development server
npm run dev

# Menjalankan unit & integration test
npm run test

# Menjalankan test dalam mode watch
npm run test:watch

# Type check & build verifikasi
npm run build
```

---

## 📋 Aturan Rekayasa Perangkat Lunak (Engineering Rules)

1. **Strict Safety Protocol (Aturan Azizi):**
   - Bertindak sebagai Senior Fullstack Reviewer.
   - Jangan pernah menghapus atau mengubah file tanpa konfirmasi eksplisit dari Azizi.
2. **Pola Test-Driven Development (TDD):**
   - Setiap fitur baru wajib diawali dengan menulis unit test di `tests/` yang mendefinisikan ekspektasi input/output.
   - Pastikan test gagal (FAIL), tulis implementasi minimal yang bersih, lalu pastikan test lolos (PASS).
3. **Konvensi Mata Uang:**
   - Gunakan selalu `bigint` untuk nominal Rupiah di database dan logic kalkulasi.
   - Gunakan `formatIDR()` dari `@/lib/currency` untuk render tampilan UI.
4. **Supabase Client Usage:**
   - Gunakan `createBrowserClient` di Client Components.
   - Gunakan `createServerClient` di Server Components dan Server Actions.
   - Gunakan `createAdminClient` (service_role) **hanya** pada webhook Xendit atau task sistem yang membutuhkan bypass RLS.
5. **Kebijakan Clean Code (Prinsip Ponytail):**
   - Hindari dependensi pihak ketiga yang tidak perlu.
   - Utamakan utilitas bawaan platform web dan library yang sudah terpasang.
