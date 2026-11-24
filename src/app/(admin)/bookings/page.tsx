import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { formatIDR } from "@/lib/currency";

export default async function BookingsPage() {
  const supabase = await createClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select(`
      id,
      event_date,
      event_type,
      location,
      venue_name,
      status,
      total_price,
      client:clients (
        bride_name,
        groom_name,
        phone
      ),
      package:packages (
        name
      )
    `)
    .order("event_date", { ascending: true });

  const statusColors: Record<string, string> = {
    inquiry: "bg-yellow-100 text-yellow-800 border-yellow-200",
    confirmed: "bg-green-100 text-green-800 border-green-200",
    in_progress: "bg-orange-100 text-orange-800 border-orange-200",
    done: "bg-blue-100 text-blue-800 border-blue-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daftar Reservasi Booking</h1>
          <p className="text-sm text-slate-500">
            Kelola seluruh jadwal peliputan pengantin, pembayaran DP, dan pelunasan.
          </p>
        </div>
        <Link
          href="/bookings/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-500"
        >
          + Tambah Booking Manual
        </Link>
      </div>

      <div className="border border-slate-200 bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Tanggal Event</th>
              <th className="px-4 py-3">Nama Pasangan</th>
              <th className="px-4 py-3">Paket Layanan</th>
              <th className="px-4 py-3">Lokasi / Venue</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Total Biaya</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings?.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Belum ada data booking. Klik tombol "Tambah Booking Manual" untuk mencatat.
                </td>
              </tr>
            ) : (
              bookings?.map((b: any) => (
                <tr key={b.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {new Date(b.event_date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-800">
                      {b.client?.bride_name} & {b.client?.groom_name}
                    </div>
                    <div className="text-xs text-slate-400">{b.client?.phone}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {b.package?.name || "Custom Pricing"}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {b.venue_name ? `${b.venue_name}, ` : ""}
                    {b.location || "-"}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-medium capitalize ${
                        statusColors[b.status] || "bg-slate-100"
                      }`}
                    >
                      {b.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-slate-900">
                    {formatIDR(BigInt(b.total_price))}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/bookings/${b.id}`}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Detail & Bayar →
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
