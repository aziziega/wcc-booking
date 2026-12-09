"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { softDeleteClientAction } from "@/app/actions/client-actions";

export function SoftDeleteClientButton({
  clientId,
  clientName,
}: {
  clientId: string;
  clientName: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleArchive() {
    setLoading(true);
    setError(null);
    const res = await softDeleteClientAction(clientId);
    setLoading(false);
    if (!res.success) {
      setError(res.error || "Gagal mengarsipkan data klien.");
    } else {
      router.push("/clients");
      router.refresh();
    }
  }

  return (
    <div className="space-y-2">
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Arsipkan Klien
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs">
          <span className="text-red-800 font-medium">
            Arsipkan {clientName}? Data historis booking tetap aman.
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={handleArchive}
            className="rounded bg-red-700 px-3 py-1.5 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Ya, Arsipkan"}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => setConfirming(false)}
            className="rounded bg-white border border-stone-300 px-3 py-1.5 font-semibold text-stone-700 hover:bg-stone-50"
          >
            Batal
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
