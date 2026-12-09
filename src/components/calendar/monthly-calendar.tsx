"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

interface CalendarBooking {
  id: string;
  event_date: string;
  status: string;
  venue_name?: string | null;
  location?: string | null;
  client?: {
    bride_name: string;
    groom_name: string;
    phone?: string;
  } | null;
  package?: {
    name: string;
  } | null;
}

const statusConfig: Record<string, { label: string; badge: string; dot: string }> = {
  inquiry: {
    label: "Inquiry",
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    dot: "bg-amber-500",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    dot: "bg-emerald-600",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-orange-100 text-orange-900 border-orange-200",
    dot: "bg-orange-500",
  },
  done: {
    label: "Done",
    badge: "bg-sky-100 text-sky-900 border-sky-200",
    dot: "bg-sky-600",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-red-100 text-red-900 border-red-200",
    dot: "bg-red-600",
  },
};

export function MonthlyCalendar({ bookings }: { bookings: CalendarBooking[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startDay = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  const bookingsByDate = bookings.reduce<Record<string, CalendarBooking[]>>((acc, b) => {
    const dStr = b.event_date.split("T")[0];
    if (!acc[dStr]) acc[dStr] = [];
    acc[dStr].push(b);
    return acc;
  }, {});

  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const selectedBookings = selectedDateStr ? bookingsByDate[selectedDateStr] || [] : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900">
            {monthNames[month]} {year}
          </h2>
          <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white overflow-hidden">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Bulan sebelumnya"
              className="px-3 py-2 text-stone-700 hover:bg-stone-100 min-h-[44px] flex items-center"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className="px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 border-x border-stone-300 min-h-[44px]"
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Bulan berikutnya"
              className="px-3 py-2 text-stone-700 hover:bg-stone-100 min-h-[44px] flex items-center"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          {Object.entries(statusConfig).map(([key, config]) => (
            <div key={key} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${config.dot}`} aria-hidden="true" />
              <span className="text-stone-700">{config.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Calendar Grid (horizontal scroll on narrow phones so 7 days remain legible) */}
      <div className="rounded-xl border border-stone-200 bg-white overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-7 border-b border-stone-200 bg-stone-50 text-center text-xs font-semibold text-stone-700 py-2.5">
            <div>Senin</div>
            <div>Selasa</div>
            <div>Rabu</div>
            <div>Kamis</div>
            <div>Jumat</div>
            <div>Sabtu</div>
            <div>Minggu</div>
          </div>

          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-stone-100">
            {daysArray.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="min-h-24 bg-stone-50/60 p-2" />;
              }

              const monthStr = String(month + 1).padStart(2, "0");
              const dayStr = String(day).padStart(2, "0");
              const dateKey = `${year}-${monthStr}-${dayStr}`;
              const dayBookings = bookingsByDate[dateKey] || [];
              const isToday = new Date().toISOString().split("T")[0] === dateKey;
              const isSelected = selectedDateStr === dateKey;

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDateStr(dateKey)}
                  aria-label={`Lihat jadwal tanggal ${day} ${monthNames[month]} ${year}, ${dayBookings.length} acara`}
                  aria-pressed={isSelected}
                  className={`min-h-24 p-2 text-left transition hover:bg-rose-50/40 flex flex-col justify-between w-full ${
                    isSelected ? "ring-2 ring-rose-700 ring-inset bg-rose-50/40" : ""
                  } ${isToday ? "bg-amber-50/40" : ""}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isToday ? "bg-rose-700 text-white" : "text-stone-800"
                      }`}
                    >
                      {day}
                    </span>
                    {dayBookings.length > 0 && (
                      <span className="text-[11px] text-stone-600 font-medium">
                        {dayBookings.length} acara
                      </span>
                    )}
                  </div>

                  <div className="mt-1 space-y-1 w-full">
                    {dayBookings.slice(0, 2).map((b) => {
                      const cfg = statusConfig[b.status] || {
                        badge: "bg-stone-100 text-stone-800 border-stone-200",
                      };
                      return (
                        <div
                          key={b.id}
                          className={`truncate rounded px-1.5 py-0.5 text-[11px] font-medium border ${cfg.badge}`}
                        >
                          {b.client ? `${b.client.bride_name} & ${b.client.groom_name}` : "Acara"}
                        </div>
                      );
                    })}
                    {dayBookings.length > 2 && (
                      <div className="text-[10px] text-stone-600 font-medium pl-1">
                        +{dayBookings.length - 2} lainnya
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selectedDateStr && (
        <div className="rounded-xl border border-stone-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-base font-semibold text-stone-900">
                Jadwal Acara:{" "}
                {new Date(selectedDateStr).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <p className="text-xs text-stone-600">
                {selectedBookings.length} agenda peliputan tercatat pada tanggal ini.
              </p>
            </div>
            <Link
              href="/bookings/new"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:underline py-1"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah Booking
            </Link>
          </div>

          {selectedBookings.length === 0 ? (
            <p className="text-sm text-stone-600 py-2">
              Tidak ada jadwal peliputan pada tanggal ini. Slot studio sepenuhnya tersedia.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedBookings.map((b) => {
                const cfg = statusConfig[b.status] || {
                  label: b.status,
                  badge: "bg-stone-100 text-stone-800 border-stone-200",
                };
                return (
                  <div
                    key={b.id}
                    className="rounded-xl border border-stone-200 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase border ${cfg.badge}`}
                      >
                        {cfg.label}
                      </span>
                      <Link
                        href={`/bookings/${b.id}`}
                        className="text-xs font-semibold text-rose-700 hover:underline py-1"
                      >
                        Buka Detail
                      </Link>
                    </div>

                    <div className="font-semibold text-stone-900 text-sm">
                      {b.client?.bride_name} & {b.client?.groom_name}
                    </div>

                    <div className="text-xs text-stone-600 space-y-1">
                      <div>Paket: {b.package?.name || "Custom"}</div>
                      <div>Venue: {b.venue_name || b.location || "-"}</div>
                      {b.client?.phone && <div>WhatsApp: {b.client.phone}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
