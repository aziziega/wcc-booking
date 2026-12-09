"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createInternalBookingAction } from "@/app/actions/booking-actions";
import { ADDON_PRESETS } from "@/lib/booking-rules";
import { formatIDR } from "@/lib/currency";

interface PackageOption {
  id: string;
  name: string;
  price: number;
}

interface ClientOption {
  id: string;
  bride_name: string;
  groom_name: string;
  phone: string;
}

export function InternalBookingForm({
  packages,
  clients,
  defaultClientId,
}: {
  packages: PackageOption[];
  clients: ClientOption[];
  defaultClientId?: string;
}) {
  const router = useRouter();
  const [clientMode, setClientMode] = useState<"new" | "existing">(
    defaultClientId ? "existing" : "new"
  );
  const [existingClientId, setExistingClientId] = useState(defaultClientId || "");
  const [selectedPackageId, setSelectedPackageId] = useState("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [manualPriceOverride, setManualPriceOverride] = useState<string>("");
  const [bypassWarning, setBypassWarning] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsWarningConfirm, setNeedsWarningConfirm] = useState(false);

  const computedTotal = useMemo(() => {
    const pkg = packages.find((p) => p.id === selectedPackageId);
    const pkgPrice = pkg ? pkg.price : 0;
    const addonsTotal = ADDON_PRESETS.filter((a) => selectedAddonIds.includes(a.id)).reduce(
      (sum, a) => sum + a.price,
      0
    );
    return Math.max(pkgPrice + addonsTotal - discountAmount, 0);
  }, [packages, selectedPackageId, selectedAddonIds, discountAmount]);

  const displayedTotal = manualPriceOverride !== "" ? manualPriceOverride : String(computedTotal || "");

  function toggleAddon(id: string) {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setManualPriceOverride("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    selectedAddonIds.forEach((id) => formData.append("addonIds", id));
    if (bypassWarning) {
      formData.set("bypassWarning", "true");
    }

    const res = await createInternalBookingAction(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Gagal membuat booking.");
      if ("needsWarningConfirm" in res && res.needsWarningConfirm) {
        setNeedsWarningConfirm(true);
      }
      return;
    }

    if ("bookingId" in res && res.bookingId) {
      router.push(`/bookings/${res.bookingId}`);
    } else {
      router.push("/bookings");
    }
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-6 space-y-6"
    >
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-3.5 text-sm text-red-700 border border-red-200 space-y-2"
        >
          <p>{error}</p>
          {needsWarningConfirm && (
            <label htmlFor="bypass-warning" className="flex items-center gap-2 text-xs font-semibold text-red-900">
              <input
                id="bypass-warning"
                type="checkbox"
                checked={bypassWarning}
                onChange={(e) => setBypassWarning(e.target.checked)}
                className="h-4 w-4 rounded border-red-400 text-rose-700"
              />
              Saya konfirmasi tim studio tersedia dan lanjutkan booking di tanggal ini
            </label>
          )}
        </div>
      )}

      {/* Data Pasangan */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-2">
          <h2 className="font-semibold text-stone-900 text-sm">1. Data Pasangan & Kontak</h2>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setClientMode("new")}
              className={`rounded-md px-2.5 py-1 font-medium border ${
                clientMode === "new"
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-300"
              }`}
            >
              Klien Baru
            </button>
            <button
              type="button"
              onClick={() => setClientMode("existing")}
              className={`rounded-md px-2.5 py-1 font-medium border ${
                clientMode === "existing"
                  ? "bg-stone-900 text-white border-stone-900"
                  : "bg-white text-stone-700 border-stone-300"
              }`}
            >
              Pilih Klien Tersimpan
            </button>
          </div>
        </div>

        {clientMode === "existing" ? (
          <div>
            <label htmlFor="existing-client-select" className="block text-xs font-medium text-stone-700 mb-1">
              Pilih Pasangan Klien *
            </label>
            <select
              id="existing-client-select"
              name="existingClientId"
              required
              value={existingClientId}
              onChange={(e) => setExistingClientId(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            >
              <option value="">-- Pilih dari daftar klien --</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.bride_name} & {c.groom_name} ({c.phone})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-bride" className="block text-xs font-medium text-stone-700 mb-1">
                Nama Mempelai Wanita *
              </label>
              <input
                id="new-bride"
                type="text"
                name="brideName"
                placeholder="Nama mempelai wanita"
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="new-groom" className="block text-xs font-medium text-stone-700 mb-1">
                Nama Mempelai Pria *
              </label>
              <input
                id="new-groom"
                type="text"
                name="groomName"
                placeholder="Nama mempelai pria"
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="new-phone" className="block text-xs font-medium text-stone-700 mb-1">
                No. WhatsApp Aktif *
              </label>
              <input
                id="new-phone"
                type="tel"
                name="phone"
                placeholder="08xxxxxxxxxx"
                required
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="new-email" className="block text-xs font-medium text-stone-700 mb-1">
                Email Pengantin
              </label>
              <input
                id="new-email"
                type="email"
                name="email"
                placeholder="email@domain.com"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="new-ig" className="block text-xs font-medium text-stone-700 mb-1">
                Instagram (@username)
              </label>
              <input
                id="new-ig"
                type="text"
                name="brideInstagram"
                placeholder="@username"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="new-tiktok" className="block text-xs font-medium text-stone-700 mb-1">
                TikTok (@username)
              </label>
              <input
                id="new-tiktok"
                type="text"
                name="groomInstagram"
                placeholder="@username"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
          </div>
        )}
      </section>

      {/* Detail Acara */}
      <section className="space-y-3">
        <h2 className="font-semibold text-stone-900 text-sm border-b border-stone-200 pb-2">
          2. Waktu, Tempat, & Kontak Lapangan
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="new-date" className="block text-xs font-medium text-stone-700 mb-1">
              Tanggal Pernikahan *
            </label>
            <input
              id="new-date"
              type="date"
              name="eventDate"
              required
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="new-time" className="block text-xs font-medium text-stone-700 mb-1">
              Jam Standby WCC
            </label>
            <input
              id="new-time"
              type="time"
              name="eventTime"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="new-type" className="block text-xs font-medium text-stone-700 mb-1">
              Rangkaian Acara
            </label>
            <select
              id="new-type"
              name="eventType"
              defaultValue="full_day"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            >
              <option value="full_day">Full Day (Akad + Resepsi)</option>
              <option value="akad">Akad / Pemberkatan</option>
              <option value="resepsi">Resepsi</option>
              <option value="lamaran">Lamaran</option>
              <option value="other">Lainnya</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="new-venue" className="block text-xs font-medium text-stone-700 mb-1">
              Nama Gedung / Venue
            </label>
            <input
              id="new-venue"
              type="text"
              name="venueName"
              placeholder="Nama gedung atau hotel"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="new-location" className="block text-xs font-medium text-stone-700 mb-1">
              Kota / Daerah
            </label>
            <input
              id="new-location"
              type="text"
              name="location"
              placeholder="Kota pelaksanaan"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="new-pic-name" className="block text-xs font-medium text-stone-700 mb-1">
              Nama PIC / WO Lapangan
            </label>
            <input
              id="new-pic-name"
              type="text"
              name="picName"
              placeholder="Nama kontak lapangan"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="new-pic-phone" className="block text-xs font-medium text-stone-700 mb-1">
              No. HP PIC Lapangan
            </label>
            <input
              id="new-pic-phone"
              type="tel"
              name="picPhone"
              placeholder="08xxxxxxxxxx"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>
        </div>
      </section>

      {/* Paket, Add-ons & Biaya */}
      <section className="space-y-4">
        <h2 className="font-semibold text-stone-900 text-sm border-b border-stone-200 pb-2">
          3. Paket Layanan, Add-ons & Biaya
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="new-package" className="block text-xs font-medium text-stone-700 mb-1">
              Pilih Paket Layanan
            </label>
            <select
              id="new-package"
              name="packageId"
              value={selectedPackageId}
              onChange={(e) => {
                setSelectedPackageId(e.target.value);
                setManualPriceOverride("");
              }}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            >
              <option value="">Custom / Tanpa Paket</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatIDR(BigInt(p.price))})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="new-discount" className="block text-xs font-medium text-stone-700 mb-1">
              Diskon Manual WA (Rp)
            </label>
            <input
              id="new-discount"
              type="number"
              name="discountAmount"
              value={discountAmount}
              onChange={(e) => {
                setDiscountAmount(Number(e.target.value) || 0);
                setManualPriceOverride("");
              }}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="new-total" className="block text-xs font-medium text-stone-700 mb-1">
              Total Biaya Final (Rp) *
            </label>
            <input
              id="new-total"
              type="number"
              name="totalPrice"
              required
              placeholder="15000000"
              value={displayedTotal}
              onChange={(e) => setManualPriceOverride(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-900"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-stone-700 mb-2">Add-ons Tambahan (Opsional)</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ADDON_PRESETS.map((addon) => {
              const checked = selectedAddonIds.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  htmlFor={`addon-${addon.id}`}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs transition ${
                    checked
                      ? "border-rose-600 bg-rose-50 text-stone-900 font-medium"
                      : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <input
                    id={`addon-${addon.id}`}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAddon(addon.id)}
                    className="h-4 w-4 rounded border-stone-300 text-rose-700"
                  />
                  <span>
                    {addon.name} (+{formatIDR(BigInt(addon.price))})
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-rose-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
      >
        {loading ? "Menyimpan Booking..." : "Simpan Booking ke Jadwal"}
      </button>
    </form>
  );
}
