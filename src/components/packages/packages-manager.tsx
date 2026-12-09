"use client";

import { useState, useEffect } from "react";
import { Check, Pencil, Plus, X } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { upsertPackageAction, togglePackageStatusAction } from "@/app/actions/package-actions";

interface PackageRow {
  id: string;
  name: string;
  description: string | null;
  price: number;
  includes: string[];
  is_active: boolean;
}

export function PackagesManager({ packages }: { packages: PackageRow[] }) {
  const [editingPkg, setEditingPkg] = useState<PackageRow | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(packages.length === 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!editingPkg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) setEditingPkg(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingPkg, loading]);

  async function handleUpsert(e: React.FormEvent<HTMLFormElement>, isEditModal: boolean) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFeedback(null);

    const formData = new FormData(e.currentTarget);
    const res = await upsertPackageAction(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal menyimpan paket layanan.");
      return;
    }

    setFeedback(isEditModal ? "Paket berhasil diperbarui." : "Paket baru berhasil ditambahkan.");
    if (isEditModal) {
      setEditingPkg(null);
    } else {
      e.currentTarget.reset();
      setShowCreateForm(false);
    }
  }

  async function handleToggle(id: string, current: boolean) {
    setError(null);
    const res = await togglePackageStatusAction(id, current);
    if (!res.success) {
      setError(res.error || "Gagal mengubah status paket.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Manajemen Paket Layanan
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Atur paket jasa fotografi dan videografi pernikahan yang ditawarkan ke klien.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 transition"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {showCreateForm ? "Tutup Form Tambah" : "Tambah Paket Baru"}
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {feedback && (
        <div role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 border border-emerald-200">
          {feedback}
        </div>
      )}

      {packages.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm font-medium text-stone-800">Belum ada paket layanan terdaftar.</p>
          <p className="text-xs text-stone-600">
            Tambahkan minimal satu paket layanan agar portal booking publik (`/booking`) dapat menampilkan pilihan paket kepada calon pengantin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-xl border p-6 bg-white flex flex-col justify-between ${
                pkg.is_active ? "border-stone-200" : "border-stone-200 bg-stone-50 opacity-80"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${
                      pkg.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {pkg.is_active ? "Aktif" : "Non-Aktif"}
                  </span>
                  <span className="text-lg font-bold text-stone-900">
                    {formatIDR(BigInt(pkg.price))}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-stone-900">{pkg.name}</h3>
                {pkg.description && (
                  <p className="text-xs text-stone-600 mt-1">{pkg.description}</p>
                )}

                <div className="mt-4 border-t border-stone-100 pt-3">
                  <p className="text-xs font-semibold text-stone-700 mb-2">Rincian Benefit:</p>
                  <ul className="space-y-1.5 text-xs text-stone-700">
                    {pkg.includes.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Check className="h-3.5 w-3.5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPkg(pkg)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline py-1"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Paket
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(pkg.id, pkg.is_active)}
                  className="text-xs font-semibold text-stone-700 hover:text-stone-900 py-1"
                >
                  {pkg.is_active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateForm && (
        <div className="rounded-xl border border-stone-200 bg-white p-6 max-w-xl">
          <h2 className="font-semibold text-stone-900 text-lg mb-4">Tambah Paket Baru</h2>
          <form onSubmit={(e) => handleUpsert(e, false)} className="space-y-4">
            <div>
              <label htmlFor="pkg-name" className="block text-xs font-medium text-stone-700 mb-1">
                Nama Paket *
              </label>
              <input
                id="pkg-name"
                type="text"
                name="name"
                placeholder="Contoh: Paket Gold Cinematic"
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label htmlFor="pkg-price" className="block text-xs font-medium text-stone-700 mb-1">
                Harga (Rupiah) *
              </label>
              <input
                id="pkg-price"
                type="number"
                name="price"
                placeholder="15000000"
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label htmlFor="pkg-desc" className="block text-xs font-medium text-stone-700 mb-1">
                Deskripsi Singkat
              </label>
              <input
                id="pkg-desc"
                type="text"
                name="description"
                placeholder="Liputan full day foto dan video cinema"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <div>
              <label htmlFor="pkg-includes" className="block text-xs font-medium text-stone-700 mb-1">
                Daftar Item Benefit (pisahkan dengan baris baru)
              </label>
              <textarea
                id="pkg-includes"
                name="includes"
                rows={4}
                placeholder="2 Fotografer&#10;1 Videografer Cinema&#10;Teaser 1 Menit (24 Jam)"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
            >
              {loading ? "Menyimpan..." : "Simpan Paket"}
            </button>
          </form>
        </div>
      )}

      {editingPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-package-title"
        >
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl border border-stone-200 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h3 id="edit-package-title" className="text-lg font-semibold text-stone-900">
                Edit Paket: {editingPkg.name}
              </h3>
              <button
                type="button"
                aria-label="Tutup dialog edit paket"
                onClick={() => setEditingPkg(null)}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={(e) => handleUpsert(e, true)} className="space-y-4">
              <input type="hidden" name="id" value={editingPkg.id} />

              <div>
                <label htmlFor="edit-pkg-name" className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Paket *
                </label>
                <input
                  id="edit-pkg-name"
                  type="text"
                  name="name"
                  defaultValue={editingPkg.name}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div>
                <label htmlFor="edit-pkg-price" className="block text-xs font-medium text-stone-700 mb-1">
                  Harga (Rupiah) *
                </label>
                <input
                  id="edit-pkg-price"
                  type="number"
                  name="price"
                  defaultValue={editingPkg.price}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div>
                <label htmlFor="edit-pkg-desc" className="block text-xs font-medium text-stone-700 mb-1">
                  Deskripsi Singkat
                </label>
                <input
                  id="edit-pkg-desc"
                  type="text"
                  name="description"
                  defaultValue={editingPkg.description || ""}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div>
                <label htmlFor="edit-pkg-includes" className="block text-xs font-medium text-stone-700 mb-1">
                  Daftar Item Benefit (pisahkan dengan baris baru)
                </label>
                <textarea
                  id="edit-pkg-includes"
                  name="includes"
                  rows={4}
                  defaultValue={editingPkg.includes.join("\n")}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPkg(null)}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
