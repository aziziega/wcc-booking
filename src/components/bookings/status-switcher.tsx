"use client";

import { useState } from "react";
import { updateBookingStatusAction } from "@/app/actions/booking-actions";

export function StatusSwitcher({
  bookingId,
  currentStatus,
}: {
  bookingId: string;
  currentStatus: string;
}) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    if (
      newStatus === "cancelled" &&
      !window.confirm("Batalkan booking ini? Data tetap tersimpan sebagai arsip riwayat.")
    ) {
      return;
    }

    const previous = status;
    setLoading(true);
    setError(null);
    setStatus(newStatus);

    const res = await updateBookingStatusAction(bookingId, newStatus);
    setLoading(false);

    if (!res.success) {
      setStatus(previous);
      setError(res.error || "Gagal memperbarui status.");
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <label htmlFor="booking-status-select" className="text-xs font-medium text-stone-600">
          Status:
        </label>
        <select
          id="booking-status-select"
          value={status}
          disabled={loading}
          onChange={handleChange}
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-stone-800 disabled:opacity-50"
        >
          <option value="inquiry">Inquiry (Konsultasi)</option>
          <option value="confirmed">Confirmed (DP Valid)</option>
          <option value="in_progress">In Progress (Hari-H)</option>
          <option value="done">Done (Selesai)</option>
          <option value="cancelled">Cancelled (Batal)</option>
        </select>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
