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
    <main className="flex min-h-screen items-center justify-center p-4 bg-[#FAF8F5]">
      <div className="w-full max-w-md rounded-xl bg-white p-8 border border-stone-200">
        <div className="mb-6">
          <h1 className="font-serif text-2xl font-semibold text-stone-900">
            Setup Studio & Akun Owner
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Buat akun pemilik studio pertama kali. Halaman ini otomatis terkunci setelah akun owner dibuat.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="setup-studio" className="block text-sm font-medium text-stone-700 mb-1">
              Nama Studio WCC
            </label>
            <input
              id="setup-studio"
              type="text"
              name="studioName"
              placeholder="Nama studio pernikahan Anda"
              defaultValue="WCC Studio"
              required
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="setup-fullname" className="block text-sm font-medium text-stone-700 mb-1">
              Nama Lengkap Owner
            </label>
            <input
              id="setup-fullname"
              type="text"
              name="fullName"
              placeholder="Nama lengkap Anda"
              required
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="setup-email" className="block text-sm font-medium text-stone-700 mb-1">
              Email Pribadi Owner
            </label>
            <input
              id="setup-email"
              type="email"
              name="email"
              placeholder="owner@studio.com"
              required
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="setup-password" className="block text-sm font-medium text-stone-700 mb-1">
              Password Rahasia
            </label>
            <input
              id="setup-password"
              type="password"
              name="password"
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
            />
            <p className="text-xs text-stone-600 mt-1">
              Password hanya Anda yang mengetahui (Zero-Knowledge Architecture).
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-rose-700 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
          >
            {loading ? "Menyiapkan Studio..." : "Selesaikan Setup & Aktifkan Studio"}
          </button>
        </form>
      </div>
    </main>
  );
}
