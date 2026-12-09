import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { formatIDR } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function BookingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ bookingId?: string; manual?: string }>;
}) {
  const { bookingId, manual } = await searchParams;

  let booking: any = null;
  let business: { name: string; phone: string | null } | null = null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  if (url && !url.includes("mock.supabase.co")) {
    const admin = createAdminClient();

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
      .select("name, phone")
      .single();
    business = busData;
  }

  const rawPhone = business?.phone?.replace(/\D/g, "") || "";
  const studioWaNumber = rawPhone.startsWith("0") ? `62${rawPhone.slice(1)}` : rawPhone;

  const waMessage = booking
    ? encodeURIComponent(
        `Halo ${business?.name || "WCC Studio"}, saya ${booking.client?.bride_name} & ${booking.client?.groom_name}. Saya baru saja mengisi reservasi untuk tanggal ${booking.event_date} (Kode Booking: #${booking.id.slice(0, 8)}). Mohon konfirmasi jadwal ya.`
      )
    : "";

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Reservasi Berhasil Dicatat
          </h1>
          <p className="text-sm text-stone-600">
            Data pernikahan Anda sudah tersimpan di sistem {business?.name || "WCC Studio"}.
          </p>
        </div>

        {booking && (
          <div className="rounded-xl bg-stone-50 p-4 border border-stone-200 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-stone-600">Kode Booking</span>
              <span className="font-mono font-bold text-stone-900">
                #{booking.id.slice(0, 8)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-600">Pengantin</span>
              <span className="font-semibold text-stone-900">
                {booking.client?.bride_name} & {booking.client?.groom_name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-600">Tanggal Acara</span>
              <span className="font-semibold text-stone-900">
                {new Date(booking.event_date).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-600">Paket Layanan</span>
              <span className="font-semibold text-stone-900">
                {booking.package?.name || "Custom"}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 font-bold text-sm">
              <span className="text-stone-700">Nominal DP</span>
              <span className="text-rose-700">{formatIDR(BigInt(booking.dp_amount))}</span>
            </div>
          </div>
        )}

        {manual === "true" && (
          <div className="rounded-xl bg-amber-50 p-3.5 text-xs text-amber-950 border border-amber-200 text-left">
            <strong>Konfirmasi Pembayaran Manual:</strong> Hubungi admin studio untuk mendapatkan nomor rekening transfer dan mengirimkan bukti pembayaran DP.
          </div>
        )}

        <div className="space-y-3 pt-2">
          {studioWaNumber && (
            <a
              href={`https://wa.me/${studioWaNumber}?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 transition"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Konfirmasi via WhatsApp Studio
            </a>
          )}

          <Link
            href="/booking"
            className="inline-block text-xs font-semibold text-stone-700 hover:text-stone-900 hover:underline py-1"
          >
            Kembali ke Portal Booking
          </Link>
        </div>
      </div>
    </main>
  );
}
