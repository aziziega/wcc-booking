# 📖 Panduan Langkah Manual (Step-by-Step Manual Setup Guide)

> **Dokumen Panduan Tindakan Pengguna:** Berisi seluruh langkah yang perlu dilakukan secara manual oleh Azizi di browser (dashboard Supabase, Xendit, dan Vercel) karena membutuhkan otentikasi akun pribadi.

---

## 📑 Daftar Isi
1. [Tahap 1: Setup Development Lokal (Sekarang - ~5 Menit)](#tahap-1-setup-development-lokal-sekarang---5-menit)
2. [Tahap 2: Pengujian Webhook Xendit di Localhost (Untuk Task 6 & 7)](#tahap-2-pengujian-webhook-xendit-di-localhost-untuk-task-6--7)
3. [Tahap 3: Deployment & Handover ke Klien (Zero-Knowledge Production)](#tahap-3-deployment--handover-ke-klien-zero-knowledge-production)
4. [Troubleshooting Cepat](#troubleshooting-cepat)

---

## Tahap 1: Setup Development Lokal (Sekarang - ~5 Menit)

Langkah ini diperlukan agar database PostgreSQL dan gateway pembayaran lokal Anda terhubung dengan kode aplikasi di laptop.

### 1.1 Buat Project di Supabase
1. Buka browser dan login ke [supabase.com/dashboard](https://supabase.com/dashboard).
2. Klik tombol **"New Project"**.
3. Isi informasi project:
   - **Name:** `wcc-booking-dev` (atau nama pilihan Anda).
   - **Database Password:** Buat password yang kuat dan simpan di password manager Anda.
   - **Region:** Pilih **Singapore (`ap-southeast-1`)** agar latensi ke Indonesia sangat rendah.
4. Klik **"Create new project"** dan tunggu sekitar 1-2 menit hingga proses inisialisasi selesai.

### 1.2 Ambil Kunci API Supabase
1. Di dashboard project Supabase Anda, buka menu gear di sidebar kiri: **Project Settings > API**.
2. Salin 3 nilai berikut:
   - **Project URL** (contoh: `https://xyzabc.supabase.co`)
   - **anon / public key** (token JWT panjang)
   - **service_role secret key** *(Klik "Reveal" terlebih dahulu — token ini memiliki akses admin penuh)*.

### 1.3 Jalankan Skrip SQL Migrasi Database
1. Buka menu **SQL Editor** di sidebar kiri Supabase.
2. Buka file [supabase/migrations/20261120000000_initial_schema.sql](supabase/migrations/20261120000000_initial_schema.sql) di VS Code/editor Anda.
3. Salin (Copy) seluruh isi file SQL tersebut.
4. Tempel (Paste) ke dalam SQL Editor Supabase, lalu klik tombol hijau **"Run"** (atau tekan `Ctrl + Enter`).
5. **Verifikasi:** 
   - Masuk ke menu **Table Editor**. Anda akan melihat 6 tabel baru telah terbuat rapi: `profiles`, `business_info`, `packages`, `clients`, `bookings`, `payments`.
   - Masuk ke menu **Storage**. Anda akan melihat 1 bucket privat baru bernama `payment-proofs`.

---

### 1.4 Ambil API Key dari Xendit (Sandbox / Test Mode)
1. Buka browser dan login ke [dashboard.xendit.co](https://dashboard.xendit.co).
2. **PENTING:** Pastikan saklar (toggle) di pojok kiri atas berada pada posisi **Test Mode** (Mode Uji Coba).
3. **Generate Secret Key:**
   - Masuk ke menu **Settings > Developers > API Keys**.
   - Klik tombol **"Generate Secret Key"**.
   - Beri nama key: `wcc-dev`.
   - Pada bagian **Money-in Products**, beri izin:
     - **Invoices:** pilih **Write**.
   - Klik **Generate Key**, lalu langsung salin kuncinya (diawali `xnd_development_...`). *Simpan segera karena kunci ini hanya muncul satu kali*.
4. **Ambil Webhook Verification Token:**
   - Masuk ke menu **Settings > Developers > Webhooks**.
   - Cari bagian **Webhook Verification Token** dan salin token tersebut.

---

### 1.5 Update File `.env.local` di Proyek
Buka file `.env.local` di root folder proyek ini, lalu ganti nilai mock dengan kunci riil yang baru saja Anda salin:

```env
# Supabase Keys (dari Project Settings > API)
NEXT_PUBLIC_SUPABASE_URL=https://proyek-anda.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Xendit Keys (dari Test Mode)
XENDIT_SECRET_KEY=xnd_development_kunci_rahasia_anda...
XENDIT_CALLBACK_TOKEN=token_verifikasi_webhook_anda...

# App URL (Localhost)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Tahap 2: Pengujian Webhook Xendit di Localhost (Untuk Task 6 & 7)

Saat Anda nanti menguji coba checkout pembayaran DP dari calon pengantin di laptop:
- Server Xendit di cloud perlu mengirim notifikasi *"Pembayaran Berhasil"* kembali ke laptop Anda (`localhost:3000`).
- Karena Xendit tidak bisa mengakses `localhost`, kita butuh membuat URL HTTPS publik sementara menggunakan **ngrok** atau **cloudflared**.

### Langkah Menjalankan Webhook Tunneling:
1. Buka terminal baru (PowerShell) di laptop Anda.
2. Jalankan perintah tunneling instan (tanpa install permanen):
   ```bash
   npx ngrok http 3000
   ```
3. Anda akan mendapatkan URL HTTPS publik dari ngrok, contoh:  
   👉 `https://a1b2-c3d4.ngrok-free.app`
4. Buka kembali **Dashboard Xendit > Settings > Developers > Webhooks**.
5. Di bagian **Invoices (Paid / Expired)**, masukkan Webhook URL:
   ```text
   https://a1b2-c3d4.ngrok-free.app/api/xendit/webhook
   ```
6. Klik **Save**. Sekarang, setiap kali Anda melakukan simulasi bayar QRIS/VA di sandbox Xendit, webhook akan masuk otomatis ke localhost Anda!

---

## Tahap 3: Deployment & Handover ke Klien (Zero-Knowledge Production)

Ketika seluruh fitur sudah selesai dibangun dan siap diserahkan kepada pemilik bisnis WCC:

### 3.1 Push Kode ke GitHub Pribadi Anda
1. Buat repository baru di GitHub (misal: `wcc-booking`).
2. Di terminal proyek, tambahkan remote dan push:
   ```bash
   git remote add origin https://github.com/username-anda/wcc-booking.git
   git push -u origin dev
   ```

### 3.2 Setup Deployment di Vercel
1. Login ke [vercel.com](https://vercel.com) dan klik **"Add New > Project"**.
2. Import repository `wcc-booking` dari GitHub Anda.
3. Di bagian **Environment Variables**, masukkan variabel sesuai branch:
   - Untuk testing web sebelum go-live: gunakan keys dari branch `staging`.
   - Untuk production live klien: gunakan keys production resmi milik klien.
4. Klik **Deploy**.

### 3.3 Serah Terima ke Klien (Zero-Knowledge Handover)
Agar Anda **100% profesional dan tidak mengetahui password klien**:
1. Buatkan project Supabase resmi di akun email milik klien (atau transfer ownership).
2. Jalankan skrip SQL yang sama di SQL Editor Supabase klien.
3. Bantu klien membuat Xendit Secret Key berstatus **Live Mode** (`xnd_production_...`).
4. Pasang domain resmi studio klien (contoh: `app.wccstudio.com`).
5. Kirim pesan WhatsApp ke pemilik studio:
   > *"Halo Pak/Bu, sistem WCC Studio sudah online dan siap digunakan. Silakan buka link berikut untuk melakukan setup awal dan membuat akun Owner pribadi Anda: https://app.wccstudio.com/setup"*
6. Klien membuka link `/setup`, memasukkan nama studio, email pribadi, dan password rahasia mereka sendiri.
7. Rute `/setup` **terkunci permanen**. Anda menyerahkan sistem yang aman, elegan, dan tanpa ada celah privasi!

---

## 🛠️ Troubleshooting Cepat

| Gejala Masalah | Penyebab Utama | Solusi |
|---|---|---|
| `permission denied for table ...` | Grants post-Oct 2026 belum dijalankan di Supabase. | Buka SQL Editor di Supabase, jalankan bagian `MANDATORY GRANTS` dari file migrasi SQL. |
| `Webhook returns 401 Unauthorized` | Token `x-callback-token` tidak cocok. | Samakan nilai `XENDIT_CALLBACK_TOKEN` di `.env.local` dengan token di Dashboard Xendit Webhooks. |
| `Halaman /setup melempar ke /login` | Akun ber-role `owner` sudah pernah dibuat di database. | Jika ingin reset saat dev: hapus data user di menu *Supabase Auth > Users*. |
