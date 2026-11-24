# Domain Context: WCC Booking

> Single Source of Truth for domain terms, invariants, and load-bearing concepts in this codebase.

---

## 📸 Core Domain Terms

### 1. Booking Status Lifecycle
Status booking diatur secara ketat dengan 5 tahapan:
- **`inquiry`** 🟡: Formulir baru diisi (baik dari form publik `/booking` atau internal admin). Belum ada pembayaran terverifikasi.
- **`confirmed`** 🟢: Pembayaran Uang Muka (DP) telah terverifikasi via Xendit / manual. Tanggal resmi terkunci dalam jadwal.
- **`in_progress`** 🟠: Hari-H acara atau sedang dalam proses produksi konten. Transisi dilakukan manual oleh Admin/Owner.
- **`done`** 🔵: Acara selesai dan seluruh konten telah diserahkan, serta sisa pelunasan telah terverifikasi lunas.
- **`cancelled`** 🔴: Pembatalan acara. Tidak dihapus fisik (*soft-delete*), histori tetap ada untuk catatan keuangan.

### 2. Slot Holding & Capacity
- **`max_events_per_day`**: Batas kapasitas tim peliputan yang dapat bekerja secara paralel di hari yang sama (default: 2 acara).
- **`holding_expires_at` (30-Minute Hold)**: Kunci sementara pada tanggal saat calon pengantin berada di langkah pembayaran invoice DP. Jika tidak diselesaikan dalam 30 menit, invoice kedaluwarsa dan slot terbuka kembali.

### 3. Payment Invariants
- **DP Non-Refundable**: Uang muka yang telah dibayarkan bersifat mengikat jadwal dan tidak dapat dikembalikan jika terjadi pembatalan sepihak dari klien.
- **Verified Revenue Only**: Seluruh metrik pendapatan di dashboard **hanya** menghitung transaksi berstatus `verified`. Booking yang baru `inquiry` atau memiliki sisa tagihan `pending` tidak dihitung sebagai omset masuk.
- **Currency Storage**: Semua nominal Rupiah disimpan dalam tipe data `bigint` tanpa angka desimal.

### 4. Zero-Knowledge Authentication
- **Developer Zero-Knowledge**: Developer tidak pernah mengetahui password Owner. Akun dibuat mandiri melalui `/setup` saat database baru pertama kali deploy.
- **Owner Zero-Knowledge terhadap Staff**: Owner mengundang staf via **1-Time Invite Link (`/join?token=...`)**. Staf menentukan password rahasianya sendiri.
- **`is_active` Flag**: Staf yang resign dinonaktifkan (`is_active = false`), bukan dihapus, untuk menjaga integritas foreign key pada histori event lama.

---

## 🛡️ Invariants yang Dilarang Dilanggar
1. **Dilarang Double Booking melebihi kapasitas**: Sistem wajib memvalidasi `confirmed + active_holds < max_events_per_day` sebelum menerima transaksi baru.
2. **Dilarang Hard-Delete Record**: Seluruh entitas penting (klien, booking) menggunakan pola soft-delete (`is_deleted` atau status `cancelled`).
3. **Mandatory Post-Oct 2026 Supabase Grants**: Setiap tabel baru wajib menyertakan explicit grants untuk `anon`, `authenticated`, dan `service_role`.
