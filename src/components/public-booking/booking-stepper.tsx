"use client";

import { useState } from "react";
import { formatIDR } from "@/lib/currency";
import { submitPublicBookingAction } from "@/app/actions/public-booking-actions";

interface PackageItem {
  id: string;
  name: string;
  price: number;
  description?: string | null;
  features: string[];
}

interface BusinessInfo {
  studio_name: string;
  phone: string;
  address?: string | null;
  instagram?: string | null;
  max_events_per_day: number;
}

export function BookingStepper({
  packages,
  business,
}: {
  packages: PackageItem[];
  business: BusinessInfo | null;
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1
    eventDate: "",
    eventType: "full_day" as "akad" | "resepsi" | "lamaran" | "full_day" | "other",
    packageId: packages[0]?.id || "",
    // Step 2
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
    // Step 3
    legalAgreed: false,
  });

  const selectedPackage = packages.find((p) => p.id === formData.packageId) || packages[0];
  const pkgPrice = selectedPackage ? BigInt(selectedPackage.price) : BigInt(0);
  const estimatedDp = (Number(pkgPrice) * 0.3) > 2000000 ? Math.round(Number(pkgPrice) * 0.3) : 2000000;

  const handleNextStep = () => {
    setErrorMessage(null);
    if (currentStep === 1) {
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
      if (!formData.phone.trim() || formData.phone.length < 9) {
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
      setErrorMessage("Anda harus mencentang persetujuan syarat DP Non-Refundable.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await submitPublicBookingAction({
        ...formData,
        addonIds: [],
      });

      if (!res.success) {
        setErrorMessage(res.error || "Gagal memproses booking. Silakan coba lagi.");
        setLoading(false);
      } else {
        // Redirect ke invoice Xendit atau confirmation page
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
      {/* Brand Header */}
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          Official Booking Portal
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-2">
          {business?.studio_name || "Wedding Content Creator"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Amankan tanggal pernikahanmu dalam 3 langkah mudah. Slot eksklusif terbatas!
        </p>
      </div>

      {/* Stepper Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
          <span className={currentStep >= 1 ? "text-blue-600" : ""}>1. Tanggal & Paket</span>
          <span className={currentStep >= 2 ? "text-blue-600" : ""}>2. Data Pengantin</span>
          <span className={currentStep >= 3 ? "text-blue-600" : ""}>3. Review & DP</span>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${(currentStep / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Alert Error */}
      {errorMessage && (
        <div className="mb-6 rounded-xl bg-red-50 p-4 border border-red-200 text-xs text-red-700 flex items-center justify-between">
          <span>{errorMessage}</span>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-red-900 font-bold ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* STEP 1: Tanggal & Paket */}
      {currentStep === 1 && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Langkah 1: Kapan Hari Bahagiamu?</h2>
            <p className="text-xs text-slate-500 mt-1">
              Pilih tanggal acara dan paket dokumentasi konten video yang kamu inginkan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Pernikahan *
              </label>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rangkaian Acara
              </label>
              <select
                value={formData.eventType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    eventType: e.target.value as any,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="full_day">Full Day (Akad + Resepsi)</option>
                <option value="akad">Akad / Pemberkatan Saja</option>
                <option value="resepsi">Resepsi Saja</option>
                <option value="lamaran">Lamaran / Engagement</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Pilih Paket Layanan *
            </label>
            <div className="space-y-3">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => setFormData({ ...formData, packageId: pkg.id })}
                  className={`p-4 rounded-xl border-2 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    formData.packageId === pkg.id
                      ? "border-blue-600 bg-blue-50/20 shadow-sm"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={formData.packageId === pkg.id}
                        onChange={() => setFormData({ ...formData, packageId: pkg.id })}
                        className="text-blue-600"
                      />
                      <span className="font-bold text-slate-900 text-sm">{pkg.name}</span>
                    </div>
                    {pkg.description && (
                      <p className="text-xs text-slate-500 pl-6">{pkg.description}</p>
                    )}
                    {pkg.features && pkg.features.length > 0 && (
                      <div className="flex flex-wrap gap-1 pl-6 pt-1">
                        {pkg.features.map((f, i) => (
                          <span
                            key={i}
                            className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded font-medium"
                          >
                            ✓ {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-right sm:pl-4">
                    <div className="font-extrabold text-blue-600 text-base">
                      {formatIDR(BigInt(pkg.price))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextStep}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-500 transition"
          >
            Lanjut ke Data Pengantin →
          </button>
        </div>
      )}

      {/* STEP 2: Data Pasangan & Venue */}
      {currentStep === 2 && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Langkah 2: Data Pengantin & Lokasi</h2>
            <p className="text-xs text-slate-500 mt-1">
              Bantu tim kami mengenalmu lebih dekat dan menyiapkan tim di lokasi yang tepat.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Mempelai Wanita *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Tari"
                  value={formData.brideName}
                  onChange={(e) => setFormData({ ...formData, brideName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Mempelai Pria *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Fauzi"
                  value={formData.groomName}
                  onChange={(e) => setFormData({ ...formData, groomName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  No. WhatsApp Aktif *
                </label>
                <input
                  type="tel"
                  placeholder="081234567890"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email (untuk invoice & konfirmasi)
                </label>
                <input
                  type="email"
                  placeholder="emailkamu@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instagram (@username)
                </label>
                <input
                  type="text"
                  placeholder="@tarawedding"
                  value={formData.brideInstagram}
                  onChange={(e) => setFormData({ ...formData, brideInstagram: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  TikTok (@username)
                </label>
                <input
                  type="text"
                  placeholder="@fauzi_content"
                  value={formData.groomInstagram}
                  onChange={(e) => setFormData({ ...formData, groomInstagram: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Gedung / Venue
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Ballroom Hotel Tentrem"
                  value={formData.venueName}
                  onChange={(e) => setFormData({ ...formData, venueName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kota / Wilayah
                </label>
                <input
                  type="text"
                  placeholder="Yogyakarta"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan / Preferensi Mood Konten
              </label>
              <textarea
                rows={2}
                placeholder="Contoh: Suka tone warm cinematic, banyakin interaksi candid sama temen-temen..."
                value={formData.contentPreferences}
                onChange={(e) => setFormData({ ...formData, contentPreferences: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevStep}
              className="w-1/3 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className="w-2/3 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-500 transition"
            >
              Lanjut ke Review & DP →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Review & Bayar DP */}
      {currentStep === 3 && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Langkah 3: Review & Kunci Jadwal</h2>
            <p className="text-xs text-slate-500 mt-1">
              Periksa ringkasan pesananmu dan bayar uang muka (DP) untuk mengunci slot tim kami.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-200/60 pb-2">
              <span className="text-slate-500 text-xs">Calon Pengantin:</span>
              <span className="font-bold text-slate-800">
                {formData.brideName} & {formData.groomName}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200/60 pb-2">
              <span className="text-slate-500 text-xs">Tanggal Acara:</span>
              <span className="font-bold text-slate-800">
                {new Date(formData.eventDate).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-200/60 pb-2">
              <span className="text-slate-500 text-xs">Paket Layanan:</span>
              <span className="font-bold text-slate-800">{selectedPackage?.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200/60 pb-2">
              <span className="text-slate-500 text-xs">Total Harga Paket:</span>
              <span className="font-semibold text-slate-800">{formatIDR(pkgPrice)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold">
              <span className="text-blue-900">Uang Muka (DP) Hari Ini:</span>
              <span className="text-blue-600">{formatIDR(BigInt(estimatedDp))}</span>
            </div>
            <div className="text-[11px] text-slate-400">
              * Sisa pelunasan ({formatIDR(pkgPrice - BigInt(estimatedDp))}) dibayarkan sebelum atau di hari pelaksanaan acara.
            </div>
          </div>

          {/* Slot Lock Timer Notice */}
          <div className="rounded-xl bg-blue-50 p-3.5 border border-blue-200 text-xs text-blue-800 space-y-1">
            <div className="font-bold flex items-center gap-1">
              ⏱️ Jaminan Slot Holding 30 Menit:
            </div>
            <p>
              Saat tombol di bawah diklik, slot tanggal acaramu akan dikunci otomatis selama 30 menit di sistem kami agar tidak didahului pengantin lain.
            </p>
          </div>

          {/* Legal Non-Refundable Agreement */}
          <div className="rounded-xl bg-amber-50 p-4 border border-amber-200 text-xs text-amber-900 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer font-medium">
              <input
                type="checkbox"
                checked={formData.legalAgreed}
                onChange={(e) => setFormData({ ...formData, legalAgreed: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-blue-600 focus:ring-blue-500"
              />
              <span>
                Saya menyetujui bahwa <strong>Uang Muka (DP) bersifat Non-Refundable</strong> jika terjadi pembatalan sepihak oleh klien, dan memahami bahwa reschedule hanya dapat dilakukan apabila tanggal baru masih tersedia.
              </span>
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={loading}
              className="w-1/3 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50"
            >
              ← Kembali
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !formData.legalAgreed}
              className="w-2/3 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg hover:bg-blue-500 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? "Membuat Tagihan Xendit..." : "💳 Kunci Jadwal & Bayar DP Sekarang"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
