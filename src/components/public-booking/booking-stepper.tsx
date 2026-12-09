"use client";

import { useState, useMemo } from "react";
import { Check, Clock } from "lucide-react";
import { formatIDR } from "@/lib/currency";
import { ADDON_PRESETS, calculateDefaultDp } from "@/lib/booking-rules";
import { submitPublicBookingAction } from "@/app/actions/public-booking-actions";

interface PackageItem {
  id: string;
  name: string;
  price: number;
  description?: string | null;
  includes: string[];
}

interface BusinessInfo {
  name: string;
  phone?: string | null;
  address?: string | null;
  max_events_per_day: number;
}

export function BookingStepper({
  packages,
  business,
  loadError,
}: {
  packages: PackageItem[];
  business: BusinessInfo | null;
  loadError?: string | null;
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    eventDate: "",
    eventType: "full_day" as "akad" | "resepsi" | "lamaran" | "full_day" | "other",
    packageId: packages[0]?.id || "",
    addonIds: [] as string[],
    brideName: "",
    groomName: "",
    phone: "",
    email: "",
    brideInstagram: "",
    groomInstagram: "",
    venueName: "",
    location: "",
    eventTime: "",
    picName: "",
    picPhone: "",
    contentPreferences: "",
    legalAgreed: false,
  });

  const selectedPackage = packages.find((p) => p.id === formData.packageId) || packages[0];

  const { totalPrice, estimatedDp } = useMemo(() => {
    const pkgPrice = selectedPackage ? selectedPackage.price : 0;
    const addonsTotal = ADDON_PRESETS.filter((a) => formData.addonIds.includes(a.id)).reduce(
      (sum, a) => sum + a.price,
      0
    );
    const total = pkgPrice + addonsTotal;
    const dp = total > 0 ? calculateDefaultDp(total) : 0;
    return { totalPrice: total, estimatedDp: dp };
  }, [selectedPackage, formData.addonIds]);

  const toggleAddon = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      addonIds: prev.addonIds.includes(id)
        ? prev.addonIds.filter((item) => item !== id)
        : [...prev.addonIds, id],
    }));
  };

  const handleNextStep = () => {
    setErrorMessage(null);
    if (currentStep === 1) {
      if (packages.length === 0) {
        setErrorMessage("Paket layanan belum tersedia. Silakan hubungi tim studio.");
        return;
      }
      if (!formData.eventDate) {
        setErrorMessage("Silakan pilih tanggal acara pernikahan terlebih dahulu.");
        return;
      }
      if (!formData.packageId) {
        setErrorMessage("Silakan pilih salah satu paket layanan.");
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!formData.brideName.trim() || !formData.groomName.trim()) {
        setErrorMessage("Nama kedua calon pengantin wajib diisi.");
        return;
      }
      if (!formData.phone.trim() || formData.phone.replace(/\D/g, "").length < 9) {
        setErrorMessage("Nomor WhatsApp pengantin wajib diisi dengan benar.");
        return;
      }
      setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!formData.legalAgreed) {
      setErrorMessage("Anda harus menyetujui syarat dan ketentuan DP Non-Refundable.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await submitPublicBookingAction(formData);

      if (!res.success) {
        setErrorMessage(res.error || "Gagal memproses booking. Silakan coba lagi.");
        setLoading(false);
      } else {
        if (res.invoiceUrl) {
          window.location.href = res.invoiceUrl;
        } else {
          window.location.href = `/booking/success?bookingId=${res.bookingId}`;
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kesalahan koneksi.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="text-center mb-8 space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-stone-900">
          Reservasi Jadwal {business?.name || "WCC Studio"}
        </h1>
        <p className="text-sm text-stone-600">
          Amankan tanggal pernikahan Anda dalam 3 langkah. Slot terbatas per hari.
        </p>
      </div>

      {/* Stepper Indicator */}
      <nav aria-label="Tahapan reservasi" className="mb-8">
        <ol className="flex items-center justify-between text-xs font-semibold text-stone-600 mb-2">
          <li className={currentStep >= 1 ? "text-rose-800" : ""}>1. Tanggal & Paket</li>
          <li className={currentStep >= 2 ? "text-rose-800" : ""}>2. Data Pengantin</li>
          <li className={currentStep >= 3 ? "text-rose-800" : ""}>3. Review & DP</li>
        </ol>
        <div className="h-2 w-full bg-stone-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-rose-700 transition-all duration-300"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          />
        </div>
      </nav>

      {loadError && (
        <div
          role="alert"
          className="mb-6 rounded-xl bg-amber-50 p-4 border border-amber-200 text-xs text-amber-900 space-y-1"
        >
          <p className="font-semibold">Katalog paket belum dapat dimuat</p>
          <p>{loadError}</p>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-xl bg-red-50 p-4 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-2"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            aria-label="Tutup pesan error"
            onClick={() => setErrorMessage(null)}
            className="text-red-900 font-bold px-2 py-1"
          >
            Tutup
          </button>
        </div>
      )}

      {currentStep === 1 && (
        <div className="space-y-6 rounded-xl border border-stone-200 bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">
              Langkah 1: Pilih Tanggal & Paket
            </h2>
            <p className="text-xs text-stone-600 mt-1">
              Tentukan tanggal acara dan paket dokumentasi konten yang sesuai kebutuhan Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pub-date" className="block text-xs font-semibold text-stone-700 mb-1">
                Tanggal Pernikahan *
              </label>
              <input
                id="pub-date"
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
              />
            </div>
            <div>
              <label htmlFor="pub-type" className="block text-xs font-semibold text-stone-700 mb-1">
                Rangkaian Acara
              </label>
              <select
                id="pub-type"
                value={formData.eventType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    eventType: e.target.value as any,
                  })
                }
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
              >
                <option value="full_day">Full Day (Akad + Resepsi)</option>
                <option value="akad">Akad / Pemberkatan Saja</option>
                <option value="resepsi">Resepsi Saja</option>
                <option value="lamaran">Lamaran / Engagement</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
          </div>

          <fieldset className="space-y-3">
            <legend className="block text-xs font-semibold text-stone-700 mb-2">
              Pilih Paket Layanan *
            </legend>

            {packages.length === 0 ? (
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-5 text-center text-xs text-stone-700">
                Belum ada paket layanan aktif yang ditampilkan saat ini. Silakan hubungi tim studio melalui WhatsApp.
              </div>
            ) : (
              <div className="space-y-3">
                {packages.map((pkg) => {
                  const selected = formData.packageId === pkg.id;
                  return (
                    <label
                      key={pkg.id}
                      htmlFor={`pkg-radio-${pkg.id}`}
                      className={`p-4 rounded-xl border-2 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        selected
                          ? "border-rose-700 bg-rose-50/40"
                          : "border-stone-200 hover:border-stone-300 bg-white"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <input
                            id={`pkg-radio-${pkg.id}`}
                            type="radio"
                            name="publicPackageId"
                            checked={selected}
                            onChange={() => setFormData({ ...formData, packageId: pkg.id })}
                            className="h-4 w-4 text-rose-700"
                          />
                          <span className="font-semibold text-stone-900 text-sm">{pkg.name}</span>
                        </div>
                        {pkg.description && (
                          <p className="text-xs text-stone-600 pl-6">{pkg.description}</p>
                        )}
                        {pkg.includes && pkg.includes.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pl-6 pt-1">
                            {pkg.includes.map((item, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 text-[11px] px-2 py-0.5 rounded font-medium"
                              >
                                <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                                {item}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="sm:text-right sm:pl-4 pl-6">
                        <div className="font-bold text-stone-900 text-base">
                          {formatIDR(BigInt(pkg.price))}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="block text-xs font-semibold text-stone-700 mb-2">
              Tambahan Layanan (Opsional)
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ADDON_PRESETS.map((addon) => {
                const checked = formData.addonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    htmlFor={`pub-addon-${addon.id}`}
                    className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                      checked
                        ? "border-rose-700 bg-rose-50/40 text-stone-900 font-medium"
                        : "border-stone-200 bg-white text-stone-700"
                    }`}
                  >
                    <input
                      id={`pub-addon-${addon.id}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddon(addon.id)}
                      className="mt-0.5 h-4 w-4 rounded border-stone-300 text-rose-700"
                    />
                    <span>
                      {addon.name}
                      <span className="block text-stone-600">
                        +{formatIDR(BigInt(addon.price))}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <button
            type="button"
            onClick={handleNextStep}
            disabled={packages.length === 0}
            className="w-full rounded-lg bg-rose-700 py-3 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-50 transition"
          >
            Lanjut ke Data Pengantin
          </button>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6 rounded-xl border border-stone-200 bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">
              Langkah 2: Data Pengantin & Lokasi
            </h2>
            <p className="text-xs text-stone-600 mt-1">
              Lengkapi kontak mempelai, lokasi venue, serta PIC lapangan agar tim siap di hari acara.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pub-bride" className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama Mempelai Wanita *
                </label>
                <input
                  id="pub-bride"
                  type="text"
                  placeholder="Nama panggilan & lengkap"
                  value={formData.brideName}
                  onChange={(e) => setFormData({ ...formData, brideName: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label htmlFor="pub-groom" className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama Mempelai Pria *
                </label>
                <input
                  id="pub-groom"
                  type="text"
                  placeholder="Nama panggilan & lengkap"
                  value={formData.groomName}
                  onChange={(e) => setFormData({ ...formData, groomName: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pub-phone" className="block text-xs font-semibold text-stone-700 mb-1">
                  No. WhatsApp Aktif *
                </label>
                <input
                  id="pub-phone"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label htmlFor="pub-email" className="block text-xs font-semibold text-stone-700 mb-1">
                  Email (untuk pengiriman invoice)
                </label>
                <input
                  id="pub-email"
                  type="email"
                  placeholder="email@domain.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pub-ig" className="block text-xs font-semibold text-stone-700 mb-1">
                  Instagram (@username)
                </label>
                <input
                  id="pub-ig"
                  type="text"
                  placeholder="@username"
                  value={formData.brideInstagram}
                  onChange={(e) => setFormData({ ...formData, brideInstagram: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label htmlFor="pub-tiktok" className="block text-xs font-semibold text-stone-700 mb-1">
                  TikTok (@username)
                </label>
                <input
                  id="pub-tiktok"
                  type="text"
                  placeholder="@username"
                  value={formData.groomInstagram}
                  onChange={(e) => setFormData({ ...formData, groomInstagram: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="pub-venue" className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama Gedung / Venue
                </label>
                <input
                  id="pub-venue"
                  type="text"
                  placeholder="Nama venue"
                  value={formData.venueName}
                  onChange={(e) => setFormData({ ...formData, venueName: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label htmlFor="pub-location" className="block text-xs font-semibold text-stone-700 mb-1">
                  Kota / Wilayah
                </label>
                <input
                  id="pub-location"
                  type="text"
                  placeholder="Kota pelaksanaan"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label htmlFor="pub-time" className="block text-xs font-semibold text-stone-700 mb-1">
                  Jam Standby Tim
                </label>
                <input
                  id="pub-time"
                  type="time"
                  value={formData.eventTime}
                  onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pub-pic-name" className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama PIC / WO Lapangan
                </label>
                <input
                  id="pub-pic-name"
                  type="text"
                  placeholder="Nama koordinator lapangan"
                  value={formData.picName}
                  onChange={(e) => setFormData({ ...formData, picName: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
              <div>
                <label htmlFor="pub-pic-phone" className="block text-xs font-semibold text-stone-700 mb-1">
                  No. WhatsApp PIC Lapangan
                </label>
                <input
                  id="pub-pic-phone"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={formData.picPhone}
                  onChange={(e) => setFormData({ ...formData, picPhone: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pub-pref" className="block text-xs font-semibold text-stone-700 mb-1">
                Preferensi Mood & Lagu Konten
              </label>
              <textarea
                id="pub-pref"
                rows={2}
                placeholder="Ceritakan referensi tone video, musik favorit, atau momen yang ingin diprioritaskan..."
                value={formData.contentPreferences}
                onChange={(e) => setFormData({ ...formData, contentPreferences: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevStep}
              className="w-1/3 rounded-lg border border-stone-300 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="w-2/3 rounded-lg bg-rose-700 py-3 text-sm font-semibold text-white hover:bg-rose-800 transition"
            >
              Lanjut ke Review & DP
            </button>
          </div>
        </div>
      )}

      {currentStep === 3 && (
        <div className="space-y-6 rounded-xl border border-stone-200 bg-white p-6">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">
              Langkah 3: Review & Kunci Jadwal
            </h2>
            <p className="text-xs text-stone-600 mt-1">
              Periksa ringkasan pesanan dan bayar uang muka (DP) untuk mengunci jadwal tim studio.
            </p>
          </div>

          <div className="rounded-xl bg-stone-50 p-4 border border-stone-200 space-y-2.5 text-sm">
            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-stone-600 text-xs">Calon Pengantin</span>
              <span className="font-semibold text-stone-900">
                {formData.brideName} & {formData.groomName}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-stone-600 text-xs">Tanggal Acara</span>
              <span className="font-semibold text-stone-900">
                {new Date(formData.eventDate).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-stone-600 text-xs">Paket Layanan</span>
              <span className="font-semibold text-stone-900">{selectedPackage?.name}</span>
            </div>
            {formData.addonIds.length > 0 && (
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-600 text-xs">Add-ons</span>
                <span className="font-medium text-stone-900 text-right">
                  {ADDON_PRESETS.filter((a) => formData.addonIds.includes(a.id))
                    .map((a) => a.name)
                    .join(", ")}
                </span>
              </div>
            )}
            <div className="flex justify-between border-b border-stone-200 pb-2">
              <span className="text-stone-600 text-xs">Total Biaya Paket</span>
              <span className="font-semibold text-stone-900">
                {formatIDR(BigInt(totalPrice))}
              </span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold">
              <span className="text-stone-900">Uang Muka (DP) Hari Ini</span>
              <span className="text-rose-700">{formatIDR(BigInt(estimatedDp))}</span>
            </div>
            <p className="text-xs text-stone-600">
              Sisa pelunasan ({formatIDR(BigInt(Math.max(totalPrice - estimatedDp, 0)))}) dibayarkan menjelang hari acara.
            </p>
          </div>

          <div className="rounded-xl bg-stone-100 p-3.5 border border-stone-200 text-xs text-stone-800 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-stone-700" aria-hidden="true" />
              Jaminan Slot Holding 30 Menit
            </div>
            <p className="text-stone-700">
              Saat pembayaran dibuat, slot tanggal acara Anda dikunci otomatis selama 30 menit agar tidak diambil pasangan lain.
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-4 border border-amber-200 text-xs text-amber-950">
            <label htmlFor="pub-legal" className="flex items-start gap-2.5 font-medium">
              <input
                id="pub-legal"
                type="checkbox"
                checked={formData.legalAgreed}
                onChange={(e) => setFormData({ ...formData, legalAgreed: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-amber-500 text-rose-700"
              />
              <span>
                Saya menyetujui bahwa <strong>Uang Muka (DP) bersifat Non-Refundable</strong> jika terjadi pembatalan sepihak oleh klien, dan reschedule hanya dapat dilakukan apabila slot studio pada tanggal baru tersedia.
              </span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={loading}
              className="w-1/3 rounded-lg border border-stone-300 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition disabled:opacity-50"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !formData.legalAgreed}
              className="w-2/3 rounded-lg bg-rose-700 py-3 text-sm font-semibold text-white hover:bg-rose-800 transition disabled:opacity-50"
            >
              {loading ? "Membuat Tagihan Xendit..." : "Kunci Jadwal & Bayar DP Sekarang"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
