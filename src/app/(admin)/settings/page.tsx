import { createClient } from "@/lib/supabase/server";
import {
  updateStudioSettingsAction,
  createStaffInviteAction,
  toggleStaffStatusAction,
} from "@/app/actions/settings-actions";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("business_info")
    .select("*")
    .single();

  const { data: staffList } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pengaturan Studio & Tim</h1>
        <p className="text-sm text-slate-500">
          Kelola profil identitas studio, batas kapasitas tim harian, dan akses staf.
        </p>
      </div>

      {/* Bagian 1: Pengaturan Profil Studio */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 text-lg mb-4">Profil & Kapasitas Studio</h3>
        <form
          action={async (formData: FormData) => {
            "use server";
            await updateStudioSettingsAction(formData);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Studio</label>
              <input
                type="text"
                name="name"
                defaultValue={business?.name || "WCC Studio"}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kapasitas Tim Harian (Max Events/Hari)
              </label>
              <input
                type="number"
                name="maxEventsPerDay"
                min={1}
                max={10}
                defaultValue={business?.max_events_per_day || 2}
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <p className="text-xs text-slate-400 mt-1">
                *Sistem kalender akan mengunci tanggal jika booking aktif mencapai angka ini.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">No. WhatsApp Studio</label>
              <input
                type="text"
                name="phone"
                defaultValue={business?.phone || ""}
                placeholder="081234567890"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kota / Alamat</label>
              <input
                type="text"
                name="address"
                defaultValue={business?.address || ""}
                placeholder="Yogyakarta / Indonesia"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-blue-500"
          >
            Simpan Perubahan Studio
          </button>
        </form>
      </div>

      {/* Bagian 2: Manajemen Staf & Undangan (Zero-Knowledge) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 text-lg mb-1">Tim & Akun Staf (Zero-Knowledge)</h3>
        <p className="text-xs text-slate-500 mb-4">
          Undang staf via email atau link sekali pakai. Staf membuat password rahasia mereka sendiri.
        </p>

        {/* Tabel Staf */}
        <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs">
              <tr>
                <th className="px-4 py-3 font-semibold">Nama Lengkap</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffList?.map((staff) => (
                <tr key={staff.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{staff.full_name}</td>
                  <td className="px-4 py-3 text-xs capitalize">
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        staff.role === "owner" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {staff.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {staff.is_active ? (
                      <span className="text-green-600 font-medium">● Aktif</span>
                    ) : (
                      <span className="text-red-500 font-medium">● Dinonaktifkan</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {staff.role !== "owner" && (
                      <form
                        action={async () => {
                          "use server";
                          await toggleStaffStatusAction(staff.id, staff.is_active);
                        }}
                        className="inline"
                      >
                        <button
                          type="submit"
                          className="text-xs font-semibold text-slate-600 hover:text-red-600"
                        >
                          {staff.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Form Undangan Staf Baru */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <h4 className="font-semibold text-slate-800 text-sm mb-3">Undang Staf Baru</h4>
          <form
            action={async (formData: FormData) => {
              "use server";
              await createStaffInviteAction(formData);
            }}
            className="flex flex-col md:flex-row gap-3"
          >
            <input
              type="text"
              name="fullName"
              placeholder="Nama Lengkap Staf"
              required
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
            />
            <input
              type="email"
              name="email"
              placeholder="staf@gmail.com"
              required
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none bg-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
            >
              Kirim Undangan Staf
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
