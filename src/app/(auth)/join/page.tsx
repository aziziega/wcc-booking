"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { joinStaffAction } from "@/app/actions/auth-actions";

function JoinStaffForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("token", token);

    const result = await joinStaffAction(formData);
    setLoading(false);

    if (!result.success) {
      setError(result.error || "Gagal mengaktifkan akun staf.");
    } else if (result.redirectTo) {
      router.push(result.redirectTo);
    }
  }

  if (!token) {
    return (
      <div className="w-full max-w-md rounded-xl bg-white p-8 border border-stone-200 space-y-4 text-center">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Tautan Undangan Tidak Ditemukan
        </h1>
        <p className="text-sm text-stone-600">
          Halaman ini hanya bisa diakses lewat tautan aktivasi 1x pakai yang dibuat Owner studio di menu Pengaturan.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 transition"
        >
          Ke Halaman Login
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-xl bg-white p-8 border border-stone-200">
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Aktivasi Akun Staf Studio
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Buat password pribadi Anda sendiri. Owner studio tidak dapat melihat atau mengubah password ini.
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
          <label htmlFor="join-password" className="block text-sm font-medium text-stone-700 mb-1">
            Password Baru
          </label>
          <input
            id="join-password"
            type="password"
            name="password"
            minLength={8}
            required
            placeholder="Minimal 8 karakter"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="join-confirm" className="block text-sm font-medium text-stone-700 mb-1">
            Ulangi Password Baru
          </label>
          <input
            id="join-confirm"
            type="password"
            name="confirmPassword"
            minLength={8}
            required
            placeholder="Ketik ulang password"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-rose-700 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
        >
          {loading ? "Mengaktifkan Akun..." : "Aktifkan Akun & Masuk"}
        </button>
      </form>
    </div>
  );
}

export default function JoinPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-[#FAF8F5]">
      <Suspense fallback={<div className="text-sm text-stone-600">Memuat formulir aktivasi...</div>}>
        <JoinStaffForm />
      </Suspense>
    </main>
  );
}
