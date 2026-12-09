"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateBookingAction } from "@/app/actions/booking-actions";

interface BookingEditProps {
  booking: {
    id: string;
    package_id: string | null;
    event_date: string;
    event_time: string | null;
    event_type: string;
    location: string | null;
    venue_name: string | null;
    pic_name: string | null;
    pic_phone: string | null;
    content_preferences: string | null;
    total_price: number;
    discount_amount: number;
    notes: string | null;
  };
  packages: Array<{ id: string; name: string; price: number }>;
}

export function BookingEditForm({ booking, packages }: BookingEditProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await updateBookingAction(booking.id, formData);

    setLoading(false);
    if (!res.success) {
      setError(res.error || "Gagal menyimpan perubahan booking.");
      return;
    }

    router.push(`/bookings/${booking.id}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-6 space-y-6 max-w-3xl"
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="edit-date" className="block text-xs font-medium text-stone-700 mb-1">
            Tanggal Acara *
          </label>
          <input
            id="edit-date"
            name="eventDate"
            type="date"
            required
            defaultValue={booking.event_date}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-time" className="block text-xs font-medium text-stone-700 mb-1">
            Jam Standby Tim WCC
          </label>
          <input
            id="edit-time"
            name="eventTime"
            type="time"
            defaultValue={booking.event_time || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-type" className="block text-xs font-medium text-stone-700 mb-1">
            Rangkaian Acara
          </label>
          <select
            id="edit-type"
            name="eventType"
            defaultValue={booking.event_type || "full_day"}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="full_day">Full Day (Akad + Resepsi)</option>
            <option value="akad">Akad / Pemberkatan</option>
            <option value="resepsi">Resepsi</option>
            <option value="lamaran">Lamaran / Engagement</option>
            <option value="other">Lainnya</option>
          </select>
        </div>

        <div>
          <label htmlFor="edit-package" className="block text-xs font-medium text-stone-700 mb-1">
            Paket Layanan
          </label>
          <select
            id="edit-package"
            name="packageId"
            defaultValue={booking.package_id || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          >
            <option value="">Custom / Tanpa Paket</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (Rp {Number(p.price).toLocaleString("id-ID")})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="edit-venue" className="block text-xs font-medium text-stone-700 mb-1">
            Nama Venue / Gedung
          </label>
          <input
            id="edit-venue"
            name="venueName"
            type="text"
            defaultValue={booking.venue_name || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-location" className="block text-xs font-medium text-stone-700 mb-1">
            Kota / Daerah
          </label>
          <input
            id="edit-location"
            name="location"
            type="text"
            defaultValue={booking.location || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-pic-name" className="block text-xs font-medium text-stone-700 mb-1">
            Nama PIC / WO Lapangan
          </label>
          <input
            id="edit-pic-name"
            name="picName"
            type="text"
            defaultValue={booking.pic_name || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-pic-phone" className="block text-xs font-medium text-stone-700 mb-1">
            No. HP PIC Lapangan
          </label>
          <input
            id="edit-pic-phone"
            name="picPhone"
            type="text"
            defaultValue={booking.pic_phone || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-total" className="block text-xs font-medium text-stone-700 mb-1">
            Total Biaya Final (Rp) *
          </label>
          <input
            id="edit-total"
            name="totalPrice"
            type="number"
            required
            defaultValue={booking.total_price}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="edit-discount" className="block text-xs font-medium text-stone-700 mb-1">
            Diskon Manual (Rp)
          </label>
          <input
            id="edit-discount"
            name="discountAmount"
            type="number"
            defaultValue={booking.discount_amount}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>
      </div>

      <div>
        <label htmlFor="edit-pref" className="block text-xs font-medium text-stone-700 mb-1">
          Preferensi Mood & Konten
        </label>
        <textarea
          id="edit-pref"
          name="contentPreferences"
          rows={2}
          defaultValue={booking.content_preferences || ""}
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
        />
      </div>

      <div>
        <label htmlFor="edit-notes" className="block text-xs font-medium text-stone-700 mb-1">
          Catatan Internal Studio
        </label>
        <textarea
          id="edit-notes"
          name="notes"
          rows={2}
          defaultValue={booking.notes || ""}
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
      >
        {loading ? "Menyimpan..." : "Simpan Perubahan Booking"}
      </button>
    </form>
  );
}
