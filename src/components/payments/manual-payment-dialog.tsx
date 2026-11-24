"use client";

import { useState } from "react";
import { recordManualPaymentAction } from "@/app/actions/payment-actions";

export function ManualPaymentDialog({
  bookingId,
  suggestedAmount,
}: {
  bookingId: string;
  suggestedAmount: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("bookingId", bookingId);

    const res = await recordManualPaymentAction(formData);
    if (!res.success) {
      setError(res.error || "Gagal mencatat pembayaran manual.");
      setLoading(false);
    } else {
      setIsOpen(false);
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setIsOpen(true)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
      >
        + Catat Transfer Manual / Bukti Bayar
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Catat Pembayaran Manual</h3>
            <p className="text-xs text-slate-500">
              Gunakan form ini jika klien mentransfer langsung ke rekening bank studio atau membayar tunai di kantor.
            </p>

            {error && (
              <div className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600 border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Jenis Pembayaran *
                </label>
                <select
                  name="paymentType"
                  defaultValue="dp"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="dp">Down Payment (DP)</option>
                  <option value="installment">Termin / Cicilan</option>
                  <option value="final">Pelunasan Akhir</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nominal Pembayaran (Rp) *
                </label>
                <input
                  type="number"
                  name="amount"
                  required
                  defaultValue={suggestedAmount > 0 ? suggestedAmount : 2000000}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Metode Pembayaran
                </label>
                <input
                  type="text"
                  name="paymentMethod"
                  defaultValue="BCA Transfer"
                  placeholder="Contoh: BCA Transfer / Mandiri / Cash"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Unggah Bukti Transfer (Opsional)
                </label>
                <input
                  type="file"
                  name="proof"
                  accept="image/png, image/jpeg, image/webp"
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Catatan Tambahan
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  placeholder="Catatan dari mutasi rekening..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-blue-500 disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan & Verifikasi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
