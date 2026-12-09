"use client";

import { useEffect, useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { rescheduleBookingAction } from "@/app/actions/booking-actions";

export function RescheduleModal({
  bookingId,
  currentDate,
}: {
  bookingId: string;
  currentDate: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await rescheduleBookingAction(bookingId, newDate);
    setLoading(false);
    if (!res.success) {
      setError(res.error || "Gagal reschedule tanggal.");
    } else {
      setIsOpen(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
      >
        <CalendarClock className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
        Reschedule Tanggal
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reschedule-modal-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-stone-200 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h3 id="reschedule-modal-title" className="text-lg font-semibold text-stone-900">
                Reschedule Tanggal Acara
              </h3>
              <button
                type="button"
                aria-label="Tutup dialog reschedule"
                onClick={() => setIsOpen(false)}
                disabled={loading}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Tanggal saat ini: <strong className="text-stone-900">{currentDate}</strong>. Sistem akan memvalidasi ketersediaan slot di tanggal baru tanpa menghanguskan DP yang telah masuk.
            </p>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700 border border-red-200"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="reschedule-new-date" className="block text-xs font-medium text-stone-700 mb-1">
                  Pilih Tanggal Baru
                </label>
                <input
                  id="reschedule-new-date"
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || !newDate}
                  className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Konfirmasi Reschedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
