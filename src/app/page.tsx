import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        WCC Studio Booking System
      </h1>
      <p className="mt-4 text-base text-slate-600 max-w-md">
        Internal Management & Booking Portal untuk Wedding Content Creator.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/booking"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
        >
          Form Booking Publik
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Masuk ke Dashboard
        </Link>
      </div>
    </main>
  );
}
