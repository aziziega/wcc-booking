import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Search, MessageCircle } from "lucide-react";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const queryText = q?.trim() || "";

  const supabase = await createClient();
  let query = supabase
    .from("clients")
    .select("id, bride_name, groom_name, phone, email, wedding_date, address")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  if (queryText) {
    query = query.or(
      `bride_name.ilike.%${queryText}%,groom_name.ilike.%${queryText}%,phone.ilike.%${queryText}%`
    );
  }

  const { data: clients, error } = await query;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Data Klien & Pasangan
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Direktori seluruh pasangan pengantin yang pernah berkonsultasi atau booking.
          </p>
        </div>
        <Link
          href="/clients/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 transition"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Tambah Klien
        </Link>
      </div>

      {/* Search Form */}
      <form method="GET" className="flex flex-col sm:flex-row gap-2 max-w-md">
        <label htmlFor="client-search" className="sr-only">
          Cari nama pengantin atau nomor WhatsApp
        </label>
        <div className="relative flex-1">
          <Search
            className="h-4 w-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="client-search"
            name="q"
            type="search"
            defaultValue={queryText}
            placeholder="Cari nama pengantin atau no. WA..."
            className="w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm text-stone-900"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          Cari
        </button>
      </form>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 space-y-2"
        >
          <p className="font-semibold">Gagal memuat daftar klien</p>
          <p className="text-xs text-red-700">
            {error.message}. Periksa koneksi Supabase atau pastikan skema migrasi sudah diterapkan.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[640px]">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-700">
                <tr>
                  <th className="px-4 py-3">Pasangan</th>
                  <th className="px-4 py-3">WhatsApp</th>
                  <th className="px-4 py-3">Tanggal Acara</th>
                  <th className="px-4 py-3">Kota / Alamat</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {!clients || clients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-stone-600 space-y-2">
                      <p className="font-medium">
                        {queryText
                          ? `Tidak ditemukan klien dengan kata kunci "${queryText}".`
                          : "Belum ada data klien tercatat."}
                      </p>
                      <div>
                        <Link
                          href="/clients/new"
                          className="text-xs font-semibold text-rose-700 hover:underline"
                        >
                          Tambah data klien pertama
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  clients.map((c) => {
                    const waDigits = c.phone.replace(/\D/g, "");
                    const waNormalized = waDigits.startsWith("0")
                      ? `62${waDigits.slice(1)}`
                      : waDigits;
                    return (
                      <tr key={c.id} className="hover:bg-stone-50/70">
                        <td className="px-4 py-3.5 font-semibold text-stone-900">
                          {c.bride_name} & {c.groom_name}
                          {c.email && (
                            <div className="text-xs font-normal text-stone-600">{c.email}</div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <a
                            href={`https://wa.me/${waNormalized}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline py-1"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            {c.phone}
                          </a>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-stone-700">
                          {c.wedding_date
                            ? new Date(c.wedding_date).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "-"}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-stone-600">{c.address || "-"}</td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-3">
                          <Link
                            href={`/clients/${c.id}`}
                            className="text-xs font-semibold text-rose-700 hover:underline py-1"
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/clients/${c.id}/edit`}
                            className="text-xs font-semibold text-stone-700 hover:underline py-1"
                          >
                            Edit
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
      )}
    </div>
  );
}
