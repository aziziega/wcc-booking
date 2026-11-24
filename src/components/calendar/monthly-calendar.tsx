"use client";

import { useState } from "react";
import Link from "next/link";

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
    badge: "bg-yellow-100 text-yellow-800 border-yellow-200",
    dot: "bg-yellow-500",
  },
  confirmed: {
    label: "Confirmed",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-orange-100 text-orange-800 border-orange-200",
    dot: "bg-orange-500",
  },
  done: {
    label: "Done",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
    dot: "bg-blue-500",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-rose-100 text-rose-800 border-rose-200",
    dot: "bg-rose-500",
  },
};

export function MonthlyCalendar({ bookings }: { bookings: CalendarBooking[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sunday
  // Adjust so Monday is 0, Sunday is 6
  const startDay = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create date cells
  const daysArray: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  // Group bookings by event_date (YYYY-MM-DD)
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
      {/* Calendar Controls & Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-slate-900">
            {monthNames[month]} {year}
          </h2>
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
            <button
              onClick={prevMonth}
              className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 rounded"
              title="Bulan Sebelumnya"
            >
              ←
            </button>
            <button
              onClick={goToToday}
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 border-x border-slate-200"
            >
              Hari Ini
            </button>
            <button
              onClick={nextMonth}
              className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 rounded"
              title="Bulan Berikutnya"
            >
              →
            </button>
          </div>
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {Object.entries(statusConfig).map(([key, config]) => (
            <div key={key} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${config.dot}`} />
              <span className="text-slate-600 capitalize">{config.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Calendar Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Day Header */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-600 py-2.5">
          <div>Senin</div>
          <div>Selasa</div>
          <div>Rabu</div>
          <div>Kamis</div>
          <div>Jumat</div>
          <div>Sabtu</div>
          <div>Minggu</div>
        </div>

        {/* Days Cells */}
        <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100">
          {daysArray.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="min-h-24 bg-slate-50/40 p-2" />;
            }

            const monthStr = String(month + 1).padStart(2, "0");
            const dayStr = String(day).padStart(2, "0");
            const dateKey = `${year}-${monthStr}-${dayStr}`;
            const dayBookings = bookingsByDate[dateKey] || [];
            const isToday =
              new Date().toISOString().split("T")[0] === dateKey;
            const isSelected = selectedDateStr === dateKey;

            return (
              <div
                key={dateKey}
                onClick={() => setSelectedDateStr(dateKey)}
                className={`min-h-24 p-1.5 transition cursor-pointer hover:bg-blue-50/30 flex flex-col justify-between ${
                  isSelected ? "ring-2 ring-blue-500 ring-inset bg-blue-50/20" : ""
                } ${isToday ? "bg-amber-50/20 font-bold" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday
                        ? "bg-blue-600 text-white"
                        : "text-slate-700"
                    }`}
                  >
                    {day}
                  </span>
                  {dayBookings.length > 0 && (
                    <span className="text-[10px] text-slate-400 font-medium">
                      {dayBookings.length} event
                    </span>
                  )}
                </div>

                <div className="mt-1 space-y-1">
                  {dayBookings.slice(0, 2).map((b) => {
                    const cfg = statusConfig[b.status] || {
                      badge: "bg-slate-100 text-slate-700",
                    };
                    return (
                      <div
                        key={b.id}
                        className={`truncate rounded px-1.5 py-0.5 text-[10px] font-medium border ${cfg.badge}`}
                        title={`${b.client?.bride_name} & ${b.client?.groom_name} (${b.status})`}
                      >
                        {b.client ? `${b.client.bride_name} & ${b.client.groom_name}` : "Event"}
                      </div>
                    );
                  })}
                  {dayBookings.length > 2 && (
                    <div className="text-[9px] text-slate-500 font-medium pl-1">
                      +{dayBookings.length - 2} lagi...
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Date Detail Drawer / Box */}
      {selectedDateStr && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Jadwal Acara:{" "}
                {new Date(selectedDateStr).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <p className="text-xs text-slate-500">
                {selectedBookings.length} agenda peliputan tercatat pada tanggal ini.
              </p>
            </div>
            <Link
              href="/bookings/new"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              + Tambah Booking pada Tanggal Ini
            </Link>
          </div>

          {selectedBookings.length === 0 ? (
            <p className="text-xs text-slate-400 py-3">
              Tidak ada jadwal peliputan pengantin pada tanggal ini. Slot studio sepenuhnya tersedia.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedBookings.map((b) => {
                const cfg = statusConfig[b.status] || {
                  label: b.status,
                  badge: "bg-slate-100 text-slate-700",
                };
                return (
                  <div
                    key={b.id}
                    className="rounded-xl border border-slate-200 p-4 space-y-2 hover:border-slate-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border ${cfg.badge}`}>
                        {cfg.label}
                      </span>
                      <Link
                        href={`/bookings/${b.id}`}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Buka Detail →
                      </Link>
                    </div>

                    <div className="font-bold text-slate-900 text-sm">
                      {b.client?.bride_name} & {b.client?.groom_name}
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <div>Paket: {b.package?.name || "Custom"}</div>
                      <div>Venue: {b.venue_name || b.location || "-"}</div>
                      {b.client?.phone && <div>No. HP: {b.client.phone}</div>}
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
