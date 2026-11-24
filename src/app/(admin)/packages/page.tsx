import { createClient } from "@/lib/supabase/server";
import { formatIDR } from "@/lib/currency";
import { upsertPackageAction, togglePackageStatusAction } from "@/app/actions/package-actions";

export default async function PackagesPage() {
  const supabase = await createClient();
  const { data: packages } = await supabase
    .from("packages")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen Paket Layanan</h1>
          <p className="text-sm text-slate-500">
            Atur paket jasa fotografi & videografi pernikahan yang ditawarkan ke klien.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages?.map((pkg) => (
          <div
            key={pkg.id}
            className={`rounded-2xl border p-6 bg-white shadow-sm flex flex-col justify-between ${
              pkg.is_active ? "border-slate-200" : "border-slate-200 opacity-60 bg-slate-50"
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {pkg.is_active ? "Aktif" : "Non-Aktif"}
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {formatIDR(BigInt(pkg.price))}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{pkg.name}</h3>
              {pkg.description && (
                <p className="text-xs text-slate-500 mt-1">{pkg.description}</p>
              )}

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-700 mb-2">Item Benefit:</p>
                <ul className="space-y-1 text-xs text-slate-600">
                  {pkg.includes?.map((item: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <span className="text-green-500 font-bold">✓</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <form
                action={async () => {
                  "use server";
                  await togglePackageStatusAction(pkg.id, pkg.is_active);
                }}
              >
                <button
                  type="submit"
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  {pkg.is_active ? "Nonaktifkan Paket" : "Aktifkan Paket"}
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>

      {/* Form Tambah Paket */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm max-w-xl">
        <h3 className="font-bold text-slate-900 text-lg mb-4">Tambah Paket Baru</h3>
        <form
          action={async (formData: FormData) => {
            "use server";
            await upsertPackageAction(formData);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Nama Paket</label>
            <input
              type="text"
              name="name"
              placeholder="Contoh: Paket Gold Cinematic"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Harga (Rupiah)</label>
            <input
              type="number"
              name="price"
              placeholder="15000000"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Deskripsi Singkat</label>
            <input
              type="text"
              name="description"
              placeholder="Liputan full day foto dan video cinema"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Daftar Item Benefit (Pisahkan dengan baris baru / Enter)
            </label>
            <textarea
              name="includes"
              rows={4}
              placeholder="2 Fotografer&#10;1 Videografer Cinema&#10;Teaser 1 Menit (24 Jam)&#10;All Raw Files di Flashdisk"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-blue-500"
          >
            Simpan Paket
          </button>
        </form>
      </div>
    </div>
  );
}
