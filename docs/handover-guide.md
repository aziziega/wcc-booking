# 📖 Panduan Serah Terima Sistem (Handover Guide) - WCC Booking Management

Dokumen ini merupakan panduan resmi pengoperasian, konfigurasi awal, dan serah terima sistem aplikasi **WCC Booking** kepada klien studio.

---

## 🎯 1. Filosofi & Arsitektur Zero-Knowledge
Aplikasi ini dibangun dengan prinsip keamanan tinggi di mana **Developer (Azizi) tidak pernah mengetahui password akun Owner maupun Staff**:
1. **First-Run Setup Wizard (`/setup`):**
   - Saat aplikasi pertama kali dijalankan di domain produksi, kunjungi `https://domain-anda.com/setup`.
   - Setup wizard hanya terbuka jika belum ada akun di database.
   - Owner mendaftarkan nama lengkap, email, password, dan nama studio.
   - Begitu selesai, halaman `/setup` akan terkunci secara permanen dan otomatis dialihkan ke `/dashboard`.
2. **Undang Staff (`/settings`):**
   - Owner dapat mengundang staf/tim peliputan via tombol *Undang Staf* di menu Pengaturan.
   - Sistem menghasilkan link token 1x pakai (`/join?token=...`) yang dikirim ke staf untuk membuat password mereka sendiri.

---

## ⚙️ 2. Langkah Konfigurasi Layanan Eksternal

### A. Supabase (Database & Storage)
1. **Jalankan Migrasi SQL:**
   - Masuk ke dashboard Supabase -> **SQL Editor** -> klik *New Query*.
   - Salin isi file `supabase/migrations/20261120000000_initial_schema.sql` dan jalankan (*Run*).
2. **Verifikasi Bucket Storage:**
   - Buka menu **Storage** -> pastikan bucket `payment-proofs` sudah terbentuk dengan status *Private*.

### B. Xendit Payment Gateway
1. **Dapatkan API Key:**
   - Masuk ke dashboard [Xendit](https://dashboard.xendit.co/) -> **Settings** -> **API Keys**.
   - Buat Secret Key baru dengan izin *Money-in: Read & Write*.
   - Salin Secret Key ke environment variable: `XENDIT_SECRET_KEY`.
2. **Pasang Webhook URL:**
   - Buka menu **Settings** -> **Callbacks / Webhooks**.
   - Temukan bagian **Invoice paid / expired** -> set URL:
     ```
     https://domain-anda.com/api/xendit/webhook
     ```
   - Salin nilai **Webhook Verification Token** dari dashboard Xendit ke environment variable: `XENDIT_CALLBACK_TOKEN`.

---

## 🚀 3. Environment Variables (Vercel / Hosting)

Pastikan variabel-variabel berikut diatur pada dashboard hosting Anda (misal Vercel):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Xendit Payment Gateway
XENDIT_SECRET_KEY=xnd_development_... (atau xnd_production_...)
XENDIT_CALLBACK_TOKEN=your_webhook_verification_token

# Application URL
NEXT_PUBLIC_SITE_URL=https://domain-anda.com
```

---

## 💼 4. Alur Kerja Operasional Harian Tim Studio

### 1. Menerima Booking Publik (Dari Bio Instagram / WA)
- Klien membuka link `https://domain-anda.com/booking`.
- Klien memilih tanggal, paket layanan, mengisi data pengantin, menyetujui klausul **DP Non-Refundable**, dan membayar DP.
- Saat invoice DP aktif, slot tanggal terkunci selama **30 menit** (*slot holding*).
- Setelah pembayaran DP sukses, status reservasi otomatis berubah menjadi `Confirmed`.

### 2. Menerima Booking Manual (Konsultasi Langsung via WA)
- Staf membuka menu **Reservasi Booking** -> klik **+ Tambah Booking Manual**.
- Masukkan identitas pengantin, pilihan paket, dan diskon manual hasil negosiasi chat.
- Catat bukti transfer manual klien melalui tombol **+ Catat Transfer Manual**.

### 3. Penagihan Pelunasan (1-Click Invoice)
- Buka detail booking klien di `/bookings/[id]`.
- Pada kotak rincian biaya, klik tombol hijau **⚡ Buat Invoice Pelunasan**.
- Sistem otomatis menghitung `Total Biaya - DP Terverifikasi` dan mengirimkan tautan bayar ke klien.

### 4. Reschedule Tanggal Acara
- Jika pengantin memohon perubahan jadwal, buka detail booking -> klik **📅 Reschedule Tanggal**.
- Sistem memvalidasi kapasitas studio pada tanggal tujuan baru.
- Jika masih ada slot kosong, tanggal diperbarui tanpa menghanguskan pembayaran DP yang telah masuk.
