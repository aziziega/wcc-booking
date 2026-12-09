"use client";

import { useState } from "react";
import { Copy, Check, ExternalLink, CheckCircle2, XCircle, Image as ImageIcon } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { updateManualPaymentStatusAction } from "@/app/actions/payment-actions";

interface PaymentItem {
  id: string;
  amount: number;
  payment_type: string;
  payment_method: string | null;
  source: string;
  status: string;
  xendit_invoice_url: string | null;
  signedProofUrl?: string | null;
  paid_at: string | null;
  created_at: string;
}

export function PaymentHistoryList({
  bookingId,
  payments,
}: {
  bookingId: string;
  payments: PaymentItem[];
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCopyUrl(paymentId: string, url: string) {
    await navigator.clipboard.writeText(url);
    setCopiedId(paymentId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleVerify(paymentId: string, status: "verified" | "rejected") {
    setUpdatingId(paymentId);
    setError(null);
    const res = await updateManualPaymentStatusAction(paymentId, bookingId, status);
    setUpdatingId(null);
    if (!res.success) {
      setError(res.error || "Gagal memperbarui status pembayaran.");
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <div role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {payments.length === 0 ? (
        <p className="text-xs text-stone-600 py-4 text-center">
          Belum ada catatan pembayaran. Buat invoice Xendit atau catat transfer manual di kolom sebelah kanan.
        </p>
      ) : (
        <div className="divide-y divide-stone-100">
          {payments.map((p) => (
            <div key={p.id} className="py-3.5 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-stone-900 capitalize">
                    {p.payment_type === "dp"
                      ? "Down Payment (DP)"
                      : p.payment_type === "final"
                      ? "Pelunasan Akhir"
                      : "Termin / Cicilan"}
                  </div>
                  <div className="text-stone-600 mt-0.5">
                    {p.source === "xendit" ? "Xendit" : "Manual"}
                    {p.payment_method ? ` • ${p.payment_method}` : ""} •{" "}
                    {new Date(p.created_at).toLocaleDateString("id-ID")}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-stone-900 text-sm">
                    {formatIDR(BigInt(p.amount))}
                  </div>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                      p.status === "verified"
                        ? "bg-emerald-100 text-emerald-800"
                        : p.status === "pending"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {p.xendit_invoice_url && p.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(p.id, p.xendit_invoice_url!)}
                      className="inline-flex items-center gap-1 rounded border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      {copiedId === p.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                          Link Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          Salin Link Invoice WA
                        </>
                      )}
                    </button>
                    <a
                      href={p.xendit_invoice_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-stone-50"
                    >
                      Buka Invoice
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </>
                )}

                {p.signedProofUrl && (
                  <a
                    href={p.signedProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-50"
                  >
                    <ImageIcon className="h-3 w-3" aria-hidden="true" />
                    Lihat Bukti Transfer
                  </a>
                )}

                {p.source === "manual" && p.status === "pending" && (
                  <>
                    <button
                      type="button"
                      disabled={updatingId === p.id}
                      onClick={() => handleVerify(p.id, "verified")}
                      className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Verifikasi Lunas
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === p.id}
                      onClick={() => handleVerify(p.id, "rejected")}
                      className="inline-flex items-center gap-1 rounded border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                      Tolak
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
