import { createClient } from "@/lib/supabase/server";
import { createInternalBookingAction } from "@/app/actions/booking-actions";
import Link from "next/link";

export default async function NewBookingPage() {
  const supabase = await createClient();
  const { data: packages } = await supabase
    .from("packages")
    .select("id, name, price")
    .eq("is_active", true);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-2">
        <Link href="/bookings" className="text-sm text-slate-500 hover:text-slate-800">
          ← Kembali ke Daftar Booking
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tambah Booking Internal Baru</h1>
        <p className="text-sm text-slate-500">
          Catat data pengantin yang telah berkonsultasi via WhatsApp ke jadwal studio.
        </p>
      </div>

      <form
        action={async (formData: FormData) => {
          "use server";
          await createInternalBookingAction(formData);
        }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
      >
        {/* Identitas Pasangan */}
        <div>
          <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2 mb-3">
            1. Data Pasangan & Kontak
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Mempelai Wanita *</label>
              <input
                type="text"
                name="brideName"
                placeholder="Contoh: Siti Khadijah (Tari)"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Mempelai Pria *</label>
              <input
                type="text"
                name="groomName"
                placeholder="Contoh: Ahmad Fauzi (Fauzi)"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">No. WhatsApp Aktif *</label>
              <input
                type="text"
                name="phone"
                placeholder="081234567890"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Pengantin</label>
              <input
                type="email"
                name="email"
                placeholder="pengantin@gmail.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Instagram (@username)</label>
              <input
                type="text"
                name="brideInstagram"
                placeholder="@tari_wedding"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">TikTok (@username)</label>
              <input
                type="text"
                name="groomInstagram"
                placeholder="@fauzi_content"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Detail Acara */}
        <div>
          <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2 mb-3">
            2. Waktu, Tempat, & Kontak Lapangan
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Pernikahan *</label>
              <input
                type="date"
                name="eventDate"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Jam Standby WCC</label>
              <input
                type="time"
                name="eventTime"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Gedung / Venue</label>
              <input
                type="text"
                name="venueName"
                placeholder="Contoh: Grand Ballroom Tentrem"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kota / Daerah</label>
              <input
                type="text"
                name="location"
                placeholder="Yogyakarta"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama PIC / WO Lapangan</label>
              <input
                type="text"
                name="picName"
                placeholder="Contoh: Mas Budi WO"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">No. HP PIC Lapangan</label>
              <input
                type="text"
                name="picPhone"
                placeholder="085712345678"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Biaya & Paket */}
        <div>
          <h3 className="font-semibold text-slate-900 text-sm border-b border-slate-100 pb-2 mb-3">
            3. Paket Layanan & Biaya (Rupiah)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pilih Paket Layanan</label>
              <select
                name="packageId"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Custom / Tanpa Paket</option>
                {packages?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Rp {Number(p.price).toLocaleString("id-ID")})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Total Biaya Final (Rp) *</label>
              <input
                type="number"
                name="totalPrice"
                placeholder="15000000"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Diskon Manual WA (Rp)</label>
              <input
                type="number"
                name="discountAmount"
                placeholder="500000"
                defaultValue="0"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-500"
        >
          Simpan Booking ke Jadwal
        </button>
      </form>
    </div>
  );
}
