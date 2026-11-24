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

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setLoading(true);
    setStatus(newStatus);
    await updateBookingStatusAction(bookingId, newStatus);
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-slate-500">Status:</span>
      <select
        value={status}
        disabled={loading}
        onChange={handleChange}
        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold capitalize text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none disabled:opacity-50"
      >
        <option value="inquiry">Inquiry (Konsultasi)</option>
        <option value="confirmed">Confirmed (DP Valid)</option>
        <option value="in_progress">In Progress (Hari-H)</option>
        <option value="done">Done (Selesai)</option>
        <option value="cancelled">Cancelled (Batal)</option>
      </select>
    </div>
  );
}
