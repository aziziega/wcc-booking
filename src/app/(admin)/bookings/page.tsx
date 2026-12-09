import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { formatIDR } from "@/lib/currency";

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  const activeStatus = status || "all";
  const searchQuery = q?.trim().toLowerCase() || "";

  const supabase = await createClient();

  let query = supabase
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

  if (activeStatus !== "all") {
    query = query.eq("status", activeStatus);
  }

  const { data: rawBookings, error } = await query;

  const bookings = (rawBookings || []).filter((b: any) => {
    if (!searchQuery) return true;
    const couple = `${b.client?.bride_name || ""} ${b.client?.groom_name || ""}`.toLowerCase();
    const phone = (b.client?.phone || "").toLowerCase();
    return couple.includes(searchQuery) || phone.includes(searchQuery);
  });

  const statusColors: Record<string, string> = {
    inquiry: "bg-amber-100 text-amber-900 border-amber-200",
    confirmed: "bg-emerald-100 text-emerald-900 border-emerald-200",
    in_progress: "bg-orange-100 text-orange-900 border-orange-200",
    done: "bg-sky-100 text-sky-900 border-sky-200",
    cancelled: "bg-red-100 text-red-900 border-red-200",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Daftar Reservasi Booking
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Kelola jadwal peliputan pengantin, pembayaran DP, dan pelunasan.
          </p>
        </div>
        <Link
          href="/bookings/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 transition"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Booking Manual
        </Link>
      </div>

      {/* Filter Status & Pencarian */}
      <form method="GET" className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 max-w-sm">
          <label htmlFor="booking-search" className="sr-only">
            Cari nama pengantin atau nomor WhatsApp
          </label>
          <div className="relative">
            <Search
              className="h-4 w-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="booking-search"
              name="q"
              type="search"
              defaultValue={q || ""}
              placeholder="Cari nama pengantin atau no. WA..."
              className="w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div>
          <label htmlFor="booking-filter-status" className="sr-only">
            Filter status booking
          </label>
          <select
            id="booking-filter-status"
            name="status"
            defaultValue={activeStatus}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="all">Semua Status</option>
            <option value="inquiry">Inquiry</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <button
          type="submit"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          Terapkan Filter
        </button>
      </form>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 space-y-1"
        >
          <p className="font-semibold">Gagal memuat daftar booking</p>
          <p className="text-xs text-red-700">{error.message}</p>
        </div>
      ) : (
        <div className="border border-stone-200 bg-white rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[720px]">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-700">
                <tr>
                  <th className="px-4 py-3">Tanggal Acara</th>
                  <th className="px-4 py-3">Nama Pasangan</th>
                  <th className="px-4 py-3">Paket Layanan</th>
                  <th className="px-4 py-3">Lokasi / Venue</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total Biaya</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-stone-600 space-y-2">
                      <p className="font-medium">
                        {searchQuery || activeStatus !== "all"
                          ? "Tidak ada booking yang sesuai dengan filter pencarian."
                          : "Belum ada data booking tercatat."}
                      </p>
                      <div>
                        <Link
                          href="/bookings/new"
                          className="text-xs font-semibold text-rose-700 hover:underline"
                        >
                          Catat booking pertama
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  bookings.map((b: any) => (
                    <tr key={b.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3.5 font-medium text-stone-900 whitespace-nowrap">
                        {new Date(b.event_date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-stone-900">
                          {b.client?.bride_name} & {b.client?.groom_name}
                        </div>
                        <div className="text-xs text-stone-600">{b.client?.phone}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-700">
                        {b.package?.name || "Custom Pricing"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-stone-700">
                        {b.venue_name ? `${b.venue_name}, ` : ""}
                        {b.location || "-"}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span
                          className={`px-2.5 py-0.5 rounded-md border font-medium capitalize ${
                            statusColors[b.status] || "bg-stone-100 text-stone-800 border-stone-200"
                          }`}
                        >
                          {b.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-stone-900 whitespace-nowrap">
                        {formatIDR(BigInt(b.total_price))}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/bookings/${b.id}`}
                          className="text-xs font-semibold text-rose-700 hover:underline py-1"
                        >
                          Detail & Bayar
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
