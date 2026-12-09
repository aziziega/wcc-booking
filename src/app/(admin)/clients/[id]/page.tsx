import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle, Pencil, Plus } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { SoftDeleteClientButton } from "@/components/clients/soft-delete-client-button";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (!client || client.is_deleted) {
    notFound();
  }

  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, event_date, status, total_price, venue_name, package:packages(name)")
    .eq("client_id", id)
    .order("event_date", { ascending: true });

  const waDigits = client.phone.replace(/\D/g, "");
  const waNormalized = waDigits.startsWith("0") ? `62${waDigits.slice(1)}` : waDigits;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke Data Klien
          </Link>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            {client.bride_name} & {client.groom_name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/clients/${client.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit Klien
          </Link>
          <SoftDeleteClientButton
            clientId={client.id}
            clientName={`${client.bride_name} & ${client.groom_name}`}
          />
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-xs text-stone-600 block">WhatsApp</span>
          <a
            href={`https://wa.me/${waNormalized}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline mt-0.5"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {client.phone}
          </a>
        </div>
        <div>
          <span className="text-xs text-stone-600 block">Email</span>
          <span className="font-medium text-stone-900">{client.email || "-"}</span>
        </div>
        <div>
          <span className="text-xs text-stone-600 block">Media Sosial</span>
          <span className="font-medium text-stone-900">
            {[client.bride_instagram, client.groom_instagram].filter(Boolean).join(" / ") || "-"}
          </span>
        </div>
        <div>
          <span className="text-xs text-stone-600 block">Kota / Alamat</span>
          <span className="font-medium text-stone-900">{client.address || "-"}</span>
        </div>
        {client.notes && (
          <div className="sm:col-span-2 border-t border-stone-100 pt-3">
            <span className="text-xs text-stone-600 block">Catatan Khusus</span>
            <p className="text-sm text-stone-800 mt-1">{client.notes}</p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-stone-900">Riwayat Booking Klien</h2>
          <Link
            href={`/bookings/new?clientId=${client.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Buat Booking untuk Pasangan Ini
          </Link>
        </div>

        {!bookings || bookings.length === 0 ? (
          <p className="text-sm text-stone-600 py-4">
            Belum ada booking tercatat untuk pasangan ini.
          </p>
        ) : (
          <div className="divide-y divide-stone-100">
            {bookings.map((b: any) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-semibold text-stone-900">
                    {new Date(b.event_date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                  <div className="text-xs text-stone-600">
                    {b.package?.name || "Custom Pricing"} • {b.venue_name || "-"}
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="font-semibold text-stone-900">
                    {formatIDR(BigInt(b.total_price))}
                  </div>
                  <Link
                    href={`/bookings/${b.id}`}
                    className="text-xs font-semibold text-rose-700 hover:underline block"
                  >
                    Buka Detail Booking
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
