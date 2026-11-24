import { createClient } from "@/lib/supabase/server";
import { MonthlyCalendar } from "@/components/calendar/monthly-calendar";

export default async function CalendarPage() {
  const supabase = await createClient();

  const { data: bookings } = await supabase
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
        <h1 className="text-2xl font-bold text-slate-900">Kalender Peliputan Acara</h1>
        <p className="text-sm text-slate-500">
          Visualisasi jadwal kerja tim WCC, pantau ketersediaan slot studio, dan agenda pengantin.
        </p>
      </div>

      <MonthlyCalendar bookings={(bookings as any) || []} />
    </div>
  );
}
