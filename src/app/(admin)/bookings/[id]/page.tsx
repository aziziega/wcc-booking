import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Pencil } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { RescheduleModal } from "@/components/bookings/reschedule-modal";
import { StatusSwitcher } from "@/components/bookings/status-switcher";
import { CreateInvoiceButton } from "@/components/payments/create-invoice-button";
import { ManualPaymentDialog } from "@/components/payments/manual-payment-dialog";
import { PaymentHistoryList } from "@/components/payments/payment-history-list";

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
      addons,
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
        proof_url,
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

  const paymentsWithSignedUrls = await Promise.all(
    (booking.payments || []).map(async (p: any) => {
      if (!p.proof_url) return { ...p, signedProofUrl: null };
      const { data: signed } = await supabase.storage
        .from("payment-proofs")
        .createSignedUrl(p.proof_url, 3600);
      return { ...p, signedProofUrl: signed?.signedUrl || null };
    })
  );

  const verifiedPayments = (booking.payments || [])
    .filter((p: any) => p.status === "verified")
    .reduce((sum: bigint, p: any) => sum + BigInt(p.amount), BigInt(0));

  const totalPrice = BigInt(booking.total_price);
  const remainingBalance = totalPrice > verifiedPayments ? totalPrice - verifiedPayments : BigInt(0);

  const phoneDigits = booking.client?.phone?.replace(/\D/g, "") || "";
  const waNumber = phoneDigits.startsWith("0") ? `62${phoneDigits.slice(1)}` : phoneDigits;

  const addonsList: Array<{ name: string; price: number }> = Array.isArray(booking.addons)
    ? booking.addons
    : [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/bookings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Daftar Booking
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Detail Booking: {booking.client?.bride_name} & {booking.client?.groom_name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/bookings/${booking.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Pencil className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
            Edit Booking
          </Link>
          <RescheduleModal bookingId={booking.id} currentDate={booking.event_date} />
          <StatusSwitcher bookingId={booking.id} currentStatus={booking.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h2 className="text-sm font-semibold text-stone-900">
                Informasi Pasangan & Kontak
              </h2>
              {booking.client?.id && (
                <Link
                  href={`/clients/${booking.client.id}`}
                  className="text-xs font-semibold text-rose-700 hover:underline"
                >
                  Lihat Profil Klien
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-stone-600 block">Mempelai Wanita</span>
                <span className="font-semibold text-stone-900">{booking.client?.bride_name}</span>
                {booking.client?.bride_instagram && (
                  <span className="text-xs text-stone-700 block">
                    {booking.client.bride_instagram}
                  </span>
                )}
              </div>
              <div>
                <span className="text-xs text-stone-600 block">Mempelai Pria</span>
                <span className="font-semibold text-stone-900">{booking.client?.groom_name}</span>
                {booking.client?.groom_instagram && (
                  <span className="text-xs text-stone-700 block">
                    {booking.client.groom_instagram}
                  </span>
                )}
              </div>
              <div>
                <span className="text-xs text-stone-600 block">WhatsApp Pengantin</span>
                {waNumber ? (
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline mt-0.5"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {booking.client?.phone}
                  </a>
                ) : (
                  <span className="font-medium text-stone-700">-</span>
                )}
              </div>
              <div>
                <span className="text-xs text-stone-600 block">Email</span>
                <span className="font-medium text-stone-800">{booking.client?.email || "-"}</span>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Jadwal & Venue Pelaksanaan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-stone-600 block">Tanggal Acara</span>
                <span className="font-semibold text-stone-900 text-base">
                  {new Date(booking.event_date).toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div>
                <span className="text-xs text-stone-600 block">Jam Standby Tim WCC</span>
                <span className="font-semibold text-stone-900">
                  {booking.event_time || "Sesuai Rundown"}
                </span>
              </div>
              <div>
                <span className="text-xs text-stone-600 block">Venue / Gedung</span>
                <span className="font-semibold text-stone-900">{booking.venue_name || "-"}</span>
                {booking.location && (
                  <span className="text-xs text-stone-600 block">{booking.location}</span>
                )}
              </div>
              <div>
                <span className="text-xs text-stone-600 block">PIC / WO Lapangan</span>
                <span className="font-semibold text-stone-900">{booking.pic_name || "-"}</span>
                {booking.pic_phone && (
                  <span className="text-xs text-stone-600 block">HP: {booking.pic_phone}</span>
                )}
              </div>
            </div>
            {booking.content_preferences && (
              <div className="pt-2 border-t border-stone-100">
                <span className="text-xs text-stone-600 block">Preferensi Mood & Konten</span>
                <p className="text-xs text-stone-800 mt-1">{booking.content_preferences}</p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h2 className="text-sm font-semibold text-stone-900">Histori Pembayaran</h2>
              <span className="text-xs text-stone-600">
                {paymentsWithSignedUrls.length} transaksi tercatat
              </span>
            </div>

            <PaymentHistoryList bookingId={booking.id} payments={paymentsWithSignedUrls} />
          </section>
        </div>

        {/* Kolom Kanan: Rincian Finansial & Aksi Tagihan */}
        <div className="space-y-6">
          <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Rincian Biaya
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-stone-700">
                <span>Paket Layanan</span>
                <span className="font-medium text-stone-900">
                  {booking.package?.name || "Custom"}
                </span>
              </div>

              {addonsList.map((addon, idx) => (
                <div key={idx} className="flex justify-between text-stone-700">
                  <span>+ {addon.name}</span>
                  <span className="font-medium text-stone-900">
                    {formatIDR(BigInt(addon.price))}
                  </span>
                </div>
              ))}

              <div className="flex justify-between text-stone-700">
                <span>Diskon Khusus</span>
                <span className="font-medium text-emerald-700">
                  - {formatIDR(BigInt(booking.discount_amount))}
                </span>
              </div>

              <div className="border-t border-stone-100 pt-2 flex justify-between font-bold text-sm text-stone-900">
                <span>Total Biaya</span>
                <span>{formatIDR(totalPrice)}</span>
              </div>
            </div>

            <div className="rounded-xl bg-stone-50 p-4 border border-stone-200 space-y-2">
              <div className="flex justify-between text-xs text-stone-700">
                <span>Sudah Dibayar (Verified)</span>
                <span className="font-semibold text-emerald-800">{formatIDR(verifiedPayments)}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-700">
                <span>Sisa Tagihan</span>
                <span className="font-bold text-red-700">{formatIDR(remainingBalance)}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-stone-100">
              {remainingBalance > BigInt(0) && (
                <CreateInvoiceButton
                  bookingId={booking.id}
                  paymentType={verifiedPayments === BigInt(0) ? "dp" : "final"}
                  amount={
                    verifiedPayments === BigInt(0)
                      ? Number(booking.dp_amount || 2000000)
                      : Number(remainingBalance)
                  }
                  label={
                    verifiedPayments === BigInt(0)
                      ? "Buat Invoice DP via Xendit"
                      : `Buat Invoice Pelunasan (${formatIDR(remainingBalance)})`
                  }
                />
              )}
              <ManualPaymentDialog
                bookingId={booking.id}
                suggestedAmount={Number(remainingBalance)}
              />
            </div>

            <div className="rounded-lg bg-amber-50 p-3 text-[11px] text-amber-900 border border-amber-200 leading-relaxed">
              <strong>Klausul Reschedule & DP:</strong>
              <br />
              DP bersifat non-refundable jika terjadi pembatalan sepihak oleh klien. Reschedule tanggal hanya diperkenankan apabila slot studio pada tanggal baru masih tersedia.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
