"use client";

import { useEffect, useState } from "react";
import { ReceiptText, X } from "lucide-react";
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.append("bookingId", bookingId);

    const res = await recordManualPaymentAction(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal mencatat pembayaran manual.");
    } else {
      setIsOpen(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition"
      >
        <ReceiptText className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
        Catat Transfer Manual / Cash
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-payment-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-stone-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <h3 id="manual-payment-title" className="text-lg font-semibold text-stone-900">
                Catat Pembayaran Manual
              </h3>
              <button
                type="button"
                aria-label="Tutup dialog pembayaran manual"
                onClick={() => setIsOpen(false)}
                disabled={loading}
                className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Catat transfer bank langsung atau pembayaran tunai klien beserta foto bukti transfer.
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
                <label htmlFor="manual-pay-type" className="block text-xs font-medium text-stone-700 mb-1">
                  Jenis Pembayaran *
                </label>
                <select
                  id="manual-pay-type"
                  name="paymentType"
                  defaultValue="dp"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                >
                  <option value="dp">Down Payment (DP)</option>
                  <option value="installment">Termin / Cicilan</option>
                  <option value="final">Pelunasan Akhir</option>
                </select>
              </div>

              <div>
                <label htmlFor="manual-pay-amount" className="block text-xs font-medium text-stone-700 mb-1">
                  Nominal Pembayaran (Rp) *
                </label>
                <input
                  id="manual-pay-amount"
                  type="number"
                  name="amount"
                  required
                  defaultValue={suggestedAmount > 0 ? suggestedAmount : 2000000}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div>
                <label htmlFor="manual-pay-method" className="block text-xs font-medium text-stone-700 mb-1">
                  Metode Pembayaran
                </label>
                <input
                  id="manual-pay-method"
                  type="text"
                  name="paymentMethod"
                  defaultValue="BCA Transfer"
                  placeholder="BCA Transfer / Mandiri / Cash"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>

              <div>
                <label htmlFor="manual-pay-proof" className="block text-xs font-medium text-stone-700 mb-1">
                  Unggah Bukti Transfer (JPG/PNG/WEBP, maks 5MB)
                </label>
                <input
                  id="manual-pay-proof"
                  type="file"
                  name="proof"
                  accept="image/png, image/jpeg, image/webp"
                  className="w-full text-xs text-stone-700 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-stone-300 file:text-xs file:font-semibold file:bg-stone-50 file:text-stone-800 hover:file:bg-stone-100"
                />
              </div>

              <div>
                <label htmlFor="manual-pay-verify" className="block text-xs font-medium text-stone-700 mb-1">
                  Status Verifikasi Awal
                </label>
                <select
                  id="manual-pay-verify"
                  name="verifyImmediately"
                  defaultValue="true"
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                >
                  <option value="true">Langsung Verified (Dana sudah masuk mutasi)</option>
                  <option value="false">Pending (Menunggu cek mutasi Owner)</option>
                </select>
              </div>

              <div>
                <label htmlFor="manual-pay-notes" className="block text-xs font-medium text-stone-700 mb-1">
                  Catatan Tambahan
                </label>
                <textarea
                  id="manual-pay-notes"
                  name="notes"
                  rows={2}
                  placeholder="Catatan mutasi rekening..."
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
                  disabled={loading}
                  className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  {loading ? "Menyimpan..." : "Simpan Pembayaran"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
