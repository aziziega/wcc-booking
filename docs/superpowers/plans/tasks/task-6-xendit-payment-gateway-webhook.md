# Task 6: Xendit Payment Gateway Integration & Webhook Handler

> **Path:** `docs/superpowers/plans/tasks/task-6-xendit-payment-gateway-webhook.md`  
> **Parent Plan:** `docs/superpowers/plans/tasks/00-index-and-build-order.md`  
> **Status:** Completed ✅  
> **Prerequisites:** Task 2 & Task 5

---

## 🎯 Goal
Mengintegrasikan Xendit Invoice API v2 untuk penagihan otomatis (DP dan One-Click Pelunasan sisa tagihan), endpoint webhook yang aman dengan verifikasi `x-callback-token` dan pencegahan pemrosesan duplikat (idempotency), serta form input pembayaran manual beserta upload bukti transfer ke Supabase Storage bucket `payment-proofs`.

---

## 📂 Target Files
- **Create:** `src/lib/xendit.ts` (Client API Xendit & webhook verifier)
- **Create:** `src/app/api/xendit/create-invoice/route.ts`
- **Create:** `src/app/api/xendit/webhook/route.ts`
- **Create:** `src/app/actions/payment-actions.ts`
- **Create:** `src/components/payments/manual-payment-dialog.tsx`
- **Test:** `tests/unit/xendit-webhook.test.ts`

---

## 🔌 Interfaces
- **Consumes:** `XENDIT_SECRET_KEY`, `XENDIT_CALLBACK_TOKEN`
- **Produces:**
  - `createXenditInvoice(params: InvoiceParams) -> Promise<{ id: string; invoiceUrl: string }>`
  - `verifyWebhookToken(headerToken: string, secretToken: string) -> boolean`
  - `shouldProcessWebhook(currentStatus: string, incomingStatus: string) -> boolean`
  - `POST /api/xendit/create-invoice` (Endpoint buat invoice DP / Pelunasan)
  - `POST /api/xendit/webhook` (Endpoint public callback verifikasi pembayaran)
  - `recordManualPayment(payload: ManualPaymentInput) -> Promise<void>`

---

## 🧪 Implementation Steps (TDD)

- [ ] **Step 1: Tulis Test untuk Keamanan Token Webhook & Idempotency**
Buat file `tests/unit/xendit-webhook.test.ts`:
```typescript
import { describe, it, expect } from "vitest";
import { verifyWebhookToken, shouldProcessWebhook } from "../../src/lib/xendit";

describe("Xendit Webhook Security", () => {
  it("rejects webhook if x-callback-token does not match", () => {
    const isValid = verifyWebhookToken("invalid-token", "correct-secret-token");
    expect(isValid).toBe(false);
  });
  it("accepts valid token", () => {
    const isValid = verifyWebhookToken("correct-secret-token", "correct-secret-token");
    expect(isValid).toBe(true);
  });
  it("skips processing if payment is already verified (idempotency)", () => {
    const shouldProcess = shouldProcessWebhook("verified", "PAID");
    expect(shouldProcess).toBe(false);
  });
});
```

- [ ] **Step 2: Jalankan Test & Pastikan Gagal (FAIL)**
```bash
npx vitest run tests/unit/xendit-webhook.test.ts
```
*Expected: FAIL (module xendit belum ada).*

- [ ] **Step 3: Implementasi Klien Xendit, API Routes, dan Input Manual**
1. Implementasi `src/lib/xendit.ts`:
   - HTTP Basic Auth encoder (`Authorization: Basic base64(XENDIT_SECRET_KEY + ":")`).
   - Fungsi `createXenditInvoice`: panggil `POST https://api.xendit.co/v2/invoices`.
   - Fungsi `verifyWebhookToken` dan `shouldProcessWebhook`.
2. Implementasi `src/app/api/xendit/create-invoice/route.ts`:
   - Validasi sesi authenticated.
   - Ambil booking_id, tentukan apakah tipe `dp` atau `final` (pelunasan).
   - Hitung sisa tagihan jika pelunasan (`total_price - verified_payments`).
   - Buat invoice Xendit dan insert record payment dengan status `pending`.
   - Kembalikan `invoice_url` ke frontend.
3. Implementasi `src/app/api/xendit/webhook/route.ts`:
   - Cek header `x-callback-token`. Jika salah -> return 401 Unauthorized.
   - Baca payload JSON (ambil `external_id`, `status`, `paid_at`, `payment_method`).
   - Gunakan `createAdminClient()` (service_role) untuk mengecek status payment saat ini.
   - Jika belum verified dan payload status `PAID` -> update payment menjadi `verified` dan update booking status menjadi `confirmed`.
   - Return status 200 OK.
4. Implementasi `manual-payment-dialog.tsx`:
   - Input nominal, tipe bayar, metode bayar, upload gambar bukti transfer ke bucket `payment-proofs` via Supabase Storage.

- [ ] **Step 4: Jalankan Test & Pastikan Lolos (PASS)**
```bash
npx vitest run tests/unit/xendit-webhook.test.ts
```
*Expected: PASS (100% test lulus).*

- [ ] **Step 5: Commit Perubahan**
```bash
git add src/ tests/
git commit -m "feat(payments): integrate xendit invoice v2, secure webhook handler, and manual payment"
```

---

## 🏆 Definition of Done (DoD)
Invoice Xendit dapat dibuat dengan 1 klik untuk DP maupun Pelunasan, webhook terproteksi dari token palsu dan request duplikat, serta pencatatan manual bukti bayar berhasil diunggah ke storage.
