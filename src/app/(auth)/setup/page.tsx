"use client";

import { useState } from "react";
import { setupFirstOwnerAction } from "@/app/actions/auth-actions";
import { useRouter } from "next/navigation";

export default function SetupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await setupFirstOwnerAction(formData);

    setLoading(false);
    if (!result.success) {
      setError(result.error || "Gagal melakukan setup.");
    } else if (result.redirectTo) {
      router.push(result.redirectTo);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
        <div className="text-center mb-6">
          <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 mb-2">
            First-Run Setup Wizard
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Setup Studio & Akun Owner</h1>
          <p className="text-sm text-slate-500 mt-1">
            Buat akun pemilik studio pertama kali. Kunci akses ini bersifat privat.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Studio WCC</label>
            <input
              type="text"
              name="studioName"
              placeholder="Contoh: Kencana Wedding Cinema"
              defaultValue="Kencana WCC Studio"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap Owner</label>
            <input
              type="text"
              name="fullName"
              placeholder="Nama Anda"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Pribadi Owner</label>
            <input
              type="email"
              name="email"
              placeholder="owner@studio.com"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password Rahasia</label>
            <input
              type="password"
              name="password"
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <p className="text-xs text-slate-400 mt-1">
              *Password ini hanya Anda yang mengetahui (Zero-Knowledge Architecture).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-500 disabled:opacity-50"
          >
            {loading ? "Menyiapkan Studio..." : "Selesaikan Setup & Aktifkan Studio"}
          </button>
        </form>
      </div>
    </div>
  );
}
