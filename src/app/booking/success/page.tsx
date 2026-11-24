import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { formatIDR } from "@/lib/currency";

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ bookingId?: string; manual?: string }>;
}) {
  const { bookingId, manual } = await searchParams;
  const admin = createAdminClient();

  let booking: any = null;
  let business: any = null;

  if (bookingId) {
    const { data: bData } = await admin
      .from("bookings")
      .select(`
        id,
        event_date,
        total_price,
        dp_amount,
        status,
        client:clients (
          bride_name,
          groom_name,
          phone
        ),
        package:packages (
          name
        )
      `)
      .eq("id", bookingId)
      .single();
    booking = bData;
  }

  const { data: busData } = await admin
    .from("business_info")
    .select("studio_name, phone")
    .single();
  business = busData;

  const studioPhone = business?.phone?.replace(/\D/g, "") || "628123456789";

  const waMessage = booking
    ? encodeURIComponent(
        `Halo ${business?.studio_name || "WCC Studio"}, saya ${booking.client?.bride_name} & ${booking.client?.groom_name}. Saya baru saja mengisi reservasi untuk tanggal ${booking.event_date} (Booking ID: ${booking.id.slice(0, 8)}). Mohon konfirmasi jadwal ya!`
      )
    : "";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-xl text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
          🎉
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
            Reservasi Berhasil
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-3">
            Terima Kasih atas Kepercayaannya!
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Data pernikahanmu sudah tersimpan aman di sistem kami.
          </p>
        </div>

        {booking && (
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/60 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Kode Booking:</span>
              <span className="font-mono font-bold text-slate-700">#{booking.id.slice(0, 8)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Pengantin:</span>
              <span className="font-semibold text-slate-800">
                {booking.client?.bride_name} & {booking.client?.groom_name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Tanggal Acara:</span>
              <span className="font-semibold text-slate-800">
                {new Date(booking.event_date).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Paket Layanan:</span>
              <span className="font-semibold text-slate-800">{booking.package?.name}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200/60 pt-2 font-bold text-sm">
              <span className="text-slate-600">Nominal DP:</span>
              <span className="text-blue-600">{formatIDR(BigInt(booking.dp_amount))}</span>
            </div>
          </div>
        )}

        {manual === "true" && (
          <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200 text-left">
            <strong>Catatan Pembayaran:</strong> Hubungi admin via WhatsApp untuk mendapatkan nomor rekening transfer studio dan kirimkan bukti pembayaran.
          </div>
        )}

        <div className="space-y-3 pt-2">
          <a
            href={`https://wa.me/${studioPhone}?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="block w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-500 transition"
          >
            💬 Hubungi WhatsApp Tim Studio
          </a>

          <Link
            href="/booking"
            className="block text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            ← Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    </div>
  );
}
