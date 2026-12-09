import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-[#FAF8F5]">
      <div className="max-w-lg space-y-4">
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          WCC Studio Booking
        </h1>
        <p className="text-base text-stone-600 leading-relaxed">
          Portal reservasi jadwal pernikahan untuk calon pengantin dan panel manajemen internal tim Wedding Content Creator.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/booking"
            className="w-full sm:w-auto rounded-lg bg-rose-700 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-800 transition"
          >
            Buka Form Booking Publik
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto rounded-lg border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100 transition"
          >
            Masuk ke Panel Studio
          </Link>
        </div>
      </div>
    </main>
  );
}
