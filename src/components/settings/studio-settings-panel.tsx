"use client";

import { useState } from "react";
import { Copy, Check, Link as LinkIcon } from "lucide-react";
import {
  updateStudioSettingsAction,
  generateStaffInviteLinkAction,
  toggleStaffStatusAction,
} from "@/app/actions/settings-actions";

interface StaffMember {
  id: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

interface BusinessSettings {
  name: string;
  phone: string | null;
  address: string | null;
  max_events_per_day: number;
}

export function StudioSettingsPanel({
  business,
  staffList,
  xenditConfigured,
}: {
  business: BusinessSettings | null;
  staffList: StaffMember[];
  xenditConfigured: boolean;
}) {
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioMessage, setStudioMessage] = useState<string | null>(null);
  const [studioError, setStudioError] = useState<string | null>(null);

  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  async function handleStudioSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStudioLoading(true);
    setStudioError(null);
    setStudioMessage(null);

    const formData = new FormData(e.currentTarget);
    const res = await updateStudioSettingsAction(formData);
    setStudioLoading(false);

    if (!res.success) {
      setStudioError(res.error || "Gagal menyimpan profil studio.");
    } else {
      setStudioMessage("Pengaturan studio berhasil diperbarui.");
    }
  }

  async function handleInviteSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setInviteLoading(true);
    setInviteError(null);
    setInviteUrl(null);

    const formData = new FormData(e.currentTarget);
    const res = await generateStaffInviteLinkAction(formData);
    setInviteLoading(false);

    if (!res.success) {
      setInviteError(res.error || "Gagal membuat tautan undangan staf.");
    } else if (res.inviteUrl) {
      setInviteUrl(res.inviteUrl);
      e.currentTarget.reset();
    }
  }

  async function handleCopyInvite() {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
          Pengaturan Studio & Tim
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Kelola profil identitas studio, batas kapasitas tim harian, koneksi Xendit, dan akses staf.
        </p>
      </div>

      {/* Profil & Kapasitas Studio */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
        <h2 className="font-semibold text-stone-900 text-lg">Profil & Kapasitas Studio</h2>

        {studioError && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700 border border-red-200">
            {studioError}
          </div>
        )}
        {studioMessage && (
          <div role="status" className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 border border-emerald-200">
            {studioMessage}
          </div>
        )}

        <form onSubmit={handleStudioSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="setting-name" className="block text-xs font-medium text-stone-700 mb-1">
                Nama Studio *
              </label>
              <input
                id="setting-name"
                type="text"
                name="name"
                defaultValue={business?.name || "WCC Studio"}
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label htmlFor="setting-capacity" className="block text-xs font-medium text-stone-700 mb-1">
                Kapasitas Tim Harian (Max Events/Hari) *
              </label>
              <input
                id="setting-capacity"
                type="number"
                name="maxEventsPerDay"
                min={1}
                max={20}
                defaultValue={business?.max_events_per_day || 2}
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
              <p className="text-xs text-stone-600 mt-1">
                Kalender memberi peringatan dan portal publik mengunci slot jika booking aktif mencapai angka ini.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="setting-phone" className="block text-xs font-medium text-stone-700 mb-1">
                No. WhatsApp Studio
              </label>
              <input
                id="setting-phone"
                type="tel"
                name="phone"
                defaultValue={business?.phone || ""}
                placeholder="08xxxxxxxxxx"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label htmlFor="setting-address" className="block text-xs font-medium text-stone-700 mb-1">
                Kota / Alamat
              </label>
              <input
                id="setting-address"
                type="text"
                name="address"
                defaultValue={business?.address || ""}
                placeholder="Kota / Indonesia"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={studioLoading}
            className="rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
          >
            {studioLoading ? "Menyimpan..." : "Simpan Perubahan Studio"}
          </button>
        </form>
      </section>

      {/* Status Integrasi Xendit */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-stone-900 text-base">Integrasi Payment Gateway (Xendit)</h2>
          <p className="text-xs text-stone-600 mt-1">
            Kunci API Xendit disimpan di environment variables server demi keamanan dan tidak dapat diedit dari browser.
          </p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold ${
            xenditConfigured
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {xenditConfigured ? "Terhubung (Live/Sandbox Key Aktif)" : "Belum Dikonfigurasi"}
        </span>
      </section>

      {/* Manajemen Staf */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-semibold text-stone-900 text-lg">Tim & Akun Staf (Zero-Knowledge)</h2>
          <p className="text-xs text-stone-600 mt-1">
            Buat tautan aktivasi 24 jam agar staf menentukan password rahasia mereka sendiri di halaman /join.
          </p>
        </div>

        <div className="border border-stone-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[480px]">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-700 text-xs">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nama Lengkap</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {staffList.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-xs text-stone-600">
                      Belum ada akun tim yang terdaftar.
                    </td>
                  </tr>
                ) : (
                  staffList.map((staff) => (
                    <tr key={staff.id}>
                      <td className="px-4 py-3 font-medium text-stone-900">{staff.full_name}</td>
                      <td className="px-4 py-3 text-xs capitalize">
                        <span
                          className={`px-2 py-0.5 rounded-md font-medium ${
                            staff.role === "owner"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-stone-100 text-stone-800"
                          }`}
                        >
                          {staff.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {staff.is_active ? (
                          <span className="text-emerald-700 font-semibold">Aktif</span>
                        ) : (
                          <span className="text-red-700 font-semibold">Dinonaktifkan</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {staff.role !== "owner" && (
                          <form
                            action={async () => {
                              await toggleStaffStatusAction(staff.id, staff.is_active);
                            }}
                            className="inline"
                          >
                            <button
                              type="submit"
                              className="text-xs font-semibold text-stone-700 hover:text-red-700 py-1"
                            >
                              {staff.is_active ? "Nonaktifkan" : "Aktifkan"}
                            </button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
          <h3 className="font-semibold text-stone-900 text-sm">Buat Tautan Undangan Staf Baru</h3>

          {inviteError && (
            <div role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
              {inviteError}
            </div>
          )}

          <form onSubmit={handleInviteSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="invite-name" className="sr-only">
                Nama Lengkap Staf
              </label>
              <input
                id="invite-name"
                type="text"
                name="fullName"
                placeholder="Nama Lengkap Staf"
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 bg-white"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="invite-email" className="sr-only">
                Email Staf
              </label>
              <input
                id="invite-email"
                type="email"
                name="email"
                placeholder="email@studio.com"
                required
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={inviteLoading}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-50"
            >
              <LinkIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {inviteLoading ? "Membuat Link..." : "Buat Link Undangan"}
            </button>
          </form>

          {inviteUrl && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-2">
              <p className="text-xs font-semibold text-emerald-900">
                Link aktivasi 24 jam berhasil dibuat. Kirimkan link ini ke WhatsApp staf:
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  readOnly
                  aria-label="Tautan undangan staf"
                  value={inviteUrl}
                  className="flex-1 rounded-md border border-emerald-300 bg-white px-2.5 py-1.5 text-xs text-stone-800 font-mono"
                />
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Salin Link
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
