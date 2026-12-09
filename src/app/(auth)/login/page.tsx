"use client";

import { Suspense, useState } from "react";
import { loginAction } from "@/app/actions/auth-actions";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") || "/dashboard";
  const messageParam = searchParams.get("message");
  const errorParam = searchParams.get("error");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("redirect", redirectParam);

    const result = await loginAction(formData);
    setLoading(false);

    if (!result.success) {
      setError(result.error || "Gagal masuk.");
    } else if (result.redirectTo) {
      router.push(result.redirectTo);
      router.refresh();
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl bg-white p-8 border border-stone-200">
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Masuk ke Studio WCC
        </h1>
        <p className="text-sm text-stone-600 mt-1">Panel Manajemen Internal</p>
      </div>

      {messageParam === "setup-success" && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 border border-emerald-200"
        >
          Setup berhasil. Silakan masuk menggunakan akun Owner Anda.
        </div>
      )}

      {messageParam === "join-success" && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 border border-emerald-200"
        >
          Akun staf berhasil diaktifkan. Silakan masuk menggunakan email dan password Anda.
        </div>
      )}

      {errorParam === "inactive" && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200"
        >
          Akun Anda telah dinonaktifkan oleh Owner studio.
        </div>
      )}

      {errorParam === "unconfigured" && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 border border-amber-200"
        >
          Database Supabase belum dikonfigurasi di `.env.local`. Isi URL dan API key Supabase Anda terlebih dahulu untuk membuka panel admin.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-stone-700 mb-1">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="nama@studio.com"
            required
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-stone-700 mb-1">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            name="password"
            placeholder="Masukkan password"
            required
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-rose-700 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
        >
          {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-[#FAF8F5]">
      <Suspense fallback={<div className="text-sm text-stone-600">Memuat formulir...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
