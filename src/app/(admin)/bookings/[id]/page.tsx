import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatIDR } from "@/lib/currency";
import { RescheduleModal } from "@/components/bookings/reschedule-modal";
import { StatusSwitcher } from "@/components/bookings/status-switcher";
import { CreateInvoiceButton } from "@/components/payments/create-invoice-button";
import { ManualPaymentDialog } from "@/components/payments/manual-payment-dialog";

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: bookingRaw } = await supabase
    .from("bookings")
    .select(`
      id,
      event_date,
      event_time,
      event_type,
      location,
      venue_name,
      pic_name,
      pic_phone,
      content_preferences,
      status,
      total_price,
      dp_amount,
      discount_amount,
      notes,
      created_at,
      client:clients (
        id,
        bride_name,
        groom_name,
        phone,
        email,
        bride_instagram,
        groom_instagram,
        address
      ),
      package:packages (
        id,
        name,
        price,
        description
      ),
      payments:payments (
        id,
        amount,
        payment_type,
        payment_method,
        source,
        status,
        xendit_invoice_url,
        paid_at,
        created_at
      )
    `)
    .eq("id", id)
    .single();

  if (!bookingRaw) {
    notFound();
  }

  const booking = bookingRaw as any;

  // Hitung total terverifikasi
  const verifiedPayments = (booking.payments || [])
    .filter((p: any) => p.status === "verified")
    .reduce((sum: bigint, p: any) => sum + BigInt(p.amount), BigInt(0));

  const totalPrice = BigInt(booking.total_price);
  const remainingBalance = totalPrice > verifiedPayments ? totalPrice - verifiedPayments : BigInt(0);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/bookings" className="text-sm text-slate-500 hover:text-slate-800">
            ← Kembali ke Daftar
          </Link>
          <span className="text-slate-300">/</span>
          <h1 className="text-xl font-bold text-slate-900">
            Detail Booking: {booking.client?.bride_name} & {booking.client?.groom_name}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <RescheduleModal bookingId={booking.id} currentDate={booking.event_date} />
          <StatusSwitcher bookingId={booking.id} currentStatus={booking.status} />
        </div>
      </div>

      {/* Grid Informasi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Kolom Kiri: Info Acara & Mempelai */}
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Informasi Pasangan & Kontak
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Mempelai Wanita</span>
                <span className="font-semibold text-slate-800">{booking.client?.bride_name}</span>
                {booking.client?.bride_instagram && (
                  <span className="text-xs text-blue-600 block">{booking.client.bride_instagram}</span>
                )}
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Mempelai Pria</span>
                <span className="font-semibold text-slate-800">{booking.client?.groom_name}</span>
                {booking.client?.groom_instagram && (
                  <span className="text-xs text-blue-600 block">{booking.client.groom_instagram}</span>
                )}
              </div>
              <div>
                <span className="text-xs text-slate-400 block">WhatsApp Pengantin</span>
                <a
                  href={`https://wa.me/${booking.client?.phone?.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-emerald-600 hover:underline"
                >
                  {booking.client?.phone} ↗
                </a>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Email</span>
                <span className="font-medium text-slate-700">{booking.client?.email || "-"}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Jadwal & Venue Pelaksanaan
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Tanggal Acara</span>
                <span className="font-bold text-slate-900 text-base">
                  {new Date(booking.event_date).toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Jam Standby Tim WCC</span>
                <span className="font-semibold text-slate-800">{booking.event_time || "Sesuai Rundown"}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Venue / Gedung</span>
                <span className="font-semibold text-slate-800">{booking.venue_name || "-"}</span>
                <span className="text-xs text-slate-500 block">{booking.location || ""}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">PIC / WO Lapangan</span>
                <span className="font-semibold text-slate-800">{booking.pic_name || "-"}</span>
                {booking.pic_phone && (
                  <span className="text-xs text-slate-500 block">HP: {booking.pic_phone}</span>
                )}
              </div>
            </div>
            {booking.content_preferences && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400 block">Preferensi Mood & Konten</span>
                <p className="text-xs text-slate-700 mt-1">{booking.content_preferences}</p>
              </div>
            )}
          </div>

          {/* Histori Pembayaran */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-sm font-semibold text-slate-900">Histori Pembayaran</h2>
              <span className="text-xs text-slate-400">
                {(booking.payments || []).length} transaksi tercatat
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {(booking.payments || []).length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  Belum ada catatan pembayaran.
                </p>
              ) : (
                booking.payments.map((p: any) => (
                  <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-800 capitalize">
                        {p.payment_type === "dp" ? "Down Payment (DP)" : p.payment_type}
                      </div>
                      <div className="text-slate-400 text-[11px]">
                        Sumber: {p.source} • {new Date(p.created_at).toLocaleDateString("id-ID")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">{formatIDR(BigInt(p.amount))}</div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          p.status === "verified"
                            ? "bg-green-100 text-green-700"
                            : p.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Rincian Finansial & Invoice */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">
              Rincian Biaya
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Paket Layanan</span>
                <span className="font-medium text-slate-900">{booking.package?.name || "Custom"}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Diskon Khusus</span>
                <span className="font-medium text-emerald-600">
                  - {formatIDR(BigInt(booking.discount_amount))}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-2 flex justify-between font-bold text-sm text-slate-900">
                <span>Total Biaya</span>
                <span>{formatIDR(totalPrice)}</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Sudah Dibayar (Verified)</span>
                <span className="font-semibold text-green-700">{formatIDR(verifiedPayments)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Sisa Tagihan</span>
                <span className="font-bold text-red-600">{formatIDR(remainingBalance)}</span>
              </div>
            </div>

            {/* Aksi Pembayaran */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              {remainingBalance > BigInt(0) && (
                <CreateInvoiceButton
                  bookingId={booking.id}
                  paymentType={verifiedPayments === BigInt(0) ? "dp" : "final"}
                  amount={Number(remainingBalance)}
                  label={
                    verifiedPayments === BigInt(0)
                      ? "⚡ Buat Invoice DP via Xendit"
                      : `⚡ Buat Invoice Pelunasan (${formatIDR(remainingBalance)})`
                  }
                />
              )}
              <ManualPaymentDialog
                bookingId={booking.id}
                suggestedAmount={Number(remainingBalance)}
              />
            </div>

            {/* Legal Notice */}
            <div className="rounded-lg bg-amber-50 p-3 text-[11px] text-amber-800 border border-amber-200/60 leading-relaxed">
              <strong>Klausul Reschedule & DP:</strong>
              <br />
              DP bersifat Non-Refundable jika terjadi pembatalan sepihak oleh klien. Reschedule tanggal hanya diperkenankan jika slot studio pada tanggal baru masih tersedia.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
