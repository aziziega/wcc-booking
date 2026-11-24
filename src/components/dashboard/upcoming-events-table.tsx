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
    inquiry: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-green-100 text-green-800",
    in_progress: "bg-orange-100 text-orange-800",
    done: "bg-blue-100 text-blue-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">Agenda Event Mendatang</h3>
          <p className="text-xs text-slate-500">
            Jadwal peliputan pernikahan terdekat yang perlu dipersiapkan tim lapangan.
          </p>
        </div>
        <Link
          href="/bookings"
          className="text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          Lihat Semua →
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
            <tr>
              <th className="px-3 py-2.5">Tanggal</th>
              <th className="px-3 py-2.5">Nama Pasangan</th>
              <th className="px-3 py-2.5">Paket & Lokasi</th>
              <th className="px-3 py-2.5">Status Booking</th>
              <th className="px-3 py-2.5 text-right">Status Bayar</th>
              <th className="px-3 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {events.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-slate-400">
                  Tidak ada event mendatang dalam waktu dekat.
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
                  <tr key={ev.id} className="hover:bg-slate-50/80">
                    <td className="px-3 py-3 font-semibold text-slate-900 whitespace-nowrap">
                      {new Date(ev.event_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-slate-800">
                        {ev.client?.bride_name} & {ev.client?.groom_name}
                      </div>
                      <div className="text-[11px] text-slate-400">{ev.client?.phone}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-slate-800 font-medium">
                        {ev.package?.name || "Custom"}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {ev.venue_name || ev.location || "-"}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          statusColors[ev.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      {isPaidFull ? (
                        <span className="text-green-700 font-semibold">Lunas</span>
                      ) : hasDp ? (
                        <span className="text-blue-700 font-semibold">DP Terbayar</span>
                      ) : (
                        <span className="text-amber-700 font-semibold">Belum Bayar</span>
                      )}
                      <div className="text-[10px] text-slate-400">
                        {formatIDR(BigInt(verifiedPaid))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/bookings/${ev.id}`}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Detail →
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
