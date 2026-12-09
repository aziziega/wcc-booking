import Link from "next/link";
import { formatIDR } from "@/lib/currency";

interface UpcomingEvent {
  id: string;
  event_date: string;
  status: string;
  total_price: number;
  venue_name?: string | null;
  location?: string | null;
  client?: {
    bride_name: string;
    groom_name: string;
    phone?: string;
  } | null;
  package?: {
    name: string;
  } | null;
  payments?: Array<{
    amount: number;
    status: string;
  }> | null;
}

export function UpcomingEventsTable({ events }: { events: UpcomingEvent[] }) {
  const statusColors: Record<string, string> = {
    inquiry: "bg-amber-100 text-amber-900",
    confirmed: "bg-emerald-100 text-emerald-900",
    in_progress: "bg-orange-100 text-orange-900",
    done: "bg-sky-100 text-sky-900",
    cancelled: "bg-red-100 text-red-900",
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900">Agenda Event Mendatang</h2>
          <p className="text-xs text-stone-600">
            Jadwal peliputan pernikahan terdekat yang perlu dipersiapkan tim lapangan.
          </p>
        </div>
        <Link
          href="/bookings"
          className="text-xs font-semibold text-rose-700 hover:underline py-1"
        >
          Lihat Semua
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[600px]">
          <thead className="bg-stone-50 text-stone-700 font-semibold border-b border-stone-200">
            <tr>
              <th className="px-3 py-2.5">Tanggal</th>
              <th className="px-3 py-2.5">Nama Pasangan</th>
              <th className="px-3 py-2.5">Paket & Lokasi</th>
              <th className="px-3 py-2.5">Status Booking</th>
              <th className="px-3 py-2.5 text-right">Status Bayar</th>
              <th className="px-3 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {events.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-stone-600">
                  Belum ada event mendatang dalam waktu dekat.
                </td>
              </tr>
            ) : (
              events.map((ev) => {
                const verifiedPaid = (ev.payments || [])
                  .filter((p) => p.status === "verified")
                  .reduce((sum, p) => sum + Number(p.amount), 0);
                const isPaidFull = verifiedPaid >= Number(ev.total_price);
                const hasDp = verifiedPaid > 0;

                return (
                  <tr key={ev.id} className="hover:bg-stone-50/70">
                    <td className="px-3 py-3 font-semibold text-stone-900 whitespace-nowrap">
                      {new Date(ev.event_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-stone-900">
                        {ev.client?.bride_name} & {ev.client?.groom_name}
                      </div>
                      <div className="text-[11px] text-stone-600">{ev.client?.phone}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-stone-900 font-medium">
                        {ev.package?.name || "Custom"}
                      </div>
                      <div className="text-[11px] text-stone-600">
                        {ev.venue_name || ev.location || "-"}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                          statusColors[ev.status] || "bg-stone-100 text-stone-800"
                        }`}
                      >
                        {ev.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      {isPaidFull ? (
                        <span className="text-emerald-800 font-semibold">Lunas</span>
                      ) : hasDp ? (
                        <span className="text-stone-800 font-semibold">DP Terbayar</span>
                      ) : (
                        <span className="text-amber-800 font-semibold">Belum Bayar</span>
                      )}
                      <div className="text-[11px] text-stone-600">
                        {formatIDR(BigInt(verifiedPaid))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/bookings/${ev.id}`}
                        className="text-xs font-semibold text-rose-700 hover:underline py-1"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
