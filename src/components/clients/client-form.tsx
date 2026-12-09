"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClientAction, updateClientAction } from "@/app/actions/client-actions";

interface ClientInitialData {
  id?: string;
  bride_name: string;
  groom_name: string;
  phone: string;
  email?: string | null;
  bride_instagram?: string | null;
  groom_instagram?: string | null;
  wedding_date?: string | null;
  address?: string | null;
  notes?: string | null;
}

export function ClientForm({ initialData }: { initialData?: ClientInitialData }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEdit = Boolean(initialData?.id);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = isEdit && initialData?.id
      ? await updateClientAction(initialData.id, formData)
      : await createClientAction(formData);

    setLoading(false);
    if (!res.success) {
      setError(res.error || "Gagal menyimpan data klien.");
      return;
    }

    if (isEdit && initialData?.id) {
      router.push(`/clients/${initialData.id}`);
    } else if ("clientId" in res && res.clientId) {
      router.push(`/clients/${res.clientId}`);
    } else {
      router.push("/clients");
    }
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-6 space-y-5 max-w-2xl"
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
          <label htmlFor="client-bride" className="block text-xs font-medium text-stone-700 mb-1">
            Nama Mempelai Wanita *
          </label>
          <input
            id="client-bride"
            name="brideName"
            type="text"
            required
            defaultValue={initialData?.bride_name || ""}
            placeholder="Contoh: Tari"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-groom" className="block text-xs font-medium text-stone-700 mb-1">
            Nama Mempelai Pria *
          </label>
          <input
            id="client-groom"
            name="groomName"
            type="text"
            required
            defaultValue={initialData?.groom_name || ""}
            placeholder="Contoh: Fauzi"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-phone" className="block text-xs font-medium text-stone-700 mb-1">
            No. WhatsApp *
          </label>
          <input
            id="client-phone"
            name="phone"
            type="tel"
            required
            defaultValue={initialData?.phone || ""}
            placeholder="08xxxxxxxxxx"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-email" className="block text-xs font-medium text-stone-700 mb-1">
            Email (opsional)
          </label>
          <input
            id="client-email"
            name="email"
            type="email"
            defaultValue={initialData?.email || ""}
            placeholder="email@domain.com"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-ig" className="block text-xs font-medium text-stone-700 mb-1">
            Instagram Mempelai
          </label>
          <input
            id="client-ig"
            name="brideInstagram"
            type="text"
            defaultValue={initialData?.bride_instagram || ""}
            placeholder="@username"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-tiktok" className="block text-xs font-medium text-stone-700 mb-1">
            TikTok / Instagram Pasangan
          </label>
          <input
            id="client-tiktok"
            name="groomInstagram"
            type="text"
            defaultValue={initialData?.groom_instagram || ""}
            placeholder="@username"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-date" className="block text-xs font-medium text-stone-700 mb-1">
            Perkiraan Tanggal Pernikahan
          </label>
          <input
            id="client-date"
            name="weddingDate"
            type="date"
            defaultValue={initialData?.wedding_date || ""}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>

        <div>
          <label htmlFor="client-address" className="block text-xs font-medium text-stone-700 mb-1">
            Kota / Alamat
          </label>
          <input
            id="client-address"
            name="address"
            type="text"
            defaultValue={initialData?.address || ""}
            placeholder="Kota domisili"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
          />
        </div>
      </div>

      <div>
        <label htmlFor="client-notes" className="block text-xs font-medium text-stone-700 mb-1">
          Catatan Khusus Klien
        </label>
        <textarea
          id="client-notes"
          name="notes"
          rows={3}
          defaultValue={initialData?.notes || ""}
          placeholder="Preferensi gaya liputan, request lagu, atau catatan komunikasi WA..."
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
      >
        {loading ? "Menyimpan..." : isEdit ? "Simpan Perubahan Klien" : "Tambah Klien"}
      </button>
    </form>
  );
}
