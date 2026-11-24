"use client";

import { useState } from "react";

export function CreateInvoiceButton({
  bookingId,
  paymentType,
  label,
  amount,
}: {
  bookingId: string;
  paymentType: "dp" | "final" | "installment";
  label: string;
  amount?: number;
}) {
  const [loading, setLoading] = useState(false);
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/xendit/create-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          paymentType,
          customAmount: amount,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Gagal membuat invoice Xendit.");
      }

      setInvoiceUrl(data.invoiceUrl);
      // Buka tab invoice jika berhasil
      window.open(data.invoiceUrl, "_blank");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-1">
      <button
        onClick={handleCreate}
        disabled={loading}
        className={`w-full rounded-lg px-3 py-2 text-xs font-semibold text-white shadow transition disabled:opacity-50 ${
          paymentType === "final"
            ? "bg-emerald-600 hover:bg-emerald-500"
            : "bg-blue-600 hover:bg-blue-500"
        }`}
      >
        {loading ? "Menyiapkan Invoice..." : label}
      </button>

      {error && <p className="text-[11px] text-red-600">{error}</p>}
      {invoiceUrl && (
        <a
          href={invoiceUrl}
          target="_blank"
          rel="noreferrer"
          className="block text-[11px] text-blue-600 font-medium text-center hover:underline"
        >
          Buka Tautan Invoice Xendit ↗
        </a>
      )}
    </div>
  );
}
