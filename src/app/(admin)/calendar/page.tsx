import { createClient } from "@/lib/supabase/server";
import { MonthlyCalendar } from "@/components/calendar/monthly-calendar";

export default async function CalendarPage() {
  const supabase = await createClient();

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(`
      id,
      event_date,
      status,
      venue_name,
      location,
      client:clients (
        bride_name,
        groom_name,
        phone
      ),
      package:packages (
        name
      )
    `)
    .order("event_date", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
          Kalender Peliputan Acara
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Pantau ketersediaan slot studio, status transaksi, dan jadwal kerja tim WCC.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 space-y-1"
        >
          <p className="font-semibold">Gagal memuat jadwal kalender</p>
          <p className="text-xs text-red-700">{error.message}</p>
        </div>
      ) : (
        <MonthlyCalendar bookings={(bookings as any) || []} />
      )}
    </div>
  );
}
