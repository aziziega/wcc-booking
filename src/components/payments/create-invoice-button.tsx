"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Copy, Check, ExternalLink } from "lucide-react";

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
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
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
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!invoiceUrl) return;
    await navigator.clipboard.writeText(invoiceUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCreate}
        disabled={loading}
        className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-white transition disabled:opacity-50 ${
          paymentType === "final"
            ? "bg-emerald-700 hover:bg-emerald-800"
            : "bg-rose-700 hover:bg-rose-800"
        }`}
      >
        <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{loading ? "Menyiapkan Invoice..." : label}</span>
      </button>

      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}

      {invoiceUrl && (
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-2.5 space-y-2">
          <div className="text-[11px] font-medium text-stone-700">
            Link Invoice Xendit siap dikirim ke WhatsApp klien:
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Salin Link Invoice
                </>
              )}
            </button>
            <a
              href={invoiceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-stone-100"
            >
              <span>Buka</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
