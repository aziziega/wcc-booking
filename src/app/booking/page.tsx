import { createAdminClient } from "@/lib/supabase/admin";
import { BookingStepper } from "@/components/public-booking/booking-stepper";

export const dynamic = "force-dynamic";

export default async function PublicBookingPage() {
  let business: {
    name: string;
    phone: string | null;
    address: string | null;
    max_events_per_day: number;
  } | null = null;
  let formattedPackages: Array<{
    id: string;
    name: string;
    price: number;
    description: string | null;
    includes: string[];
  }> = [];
  let loadError: string | null = null;

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    if (!url || url.includes("mock.supabase.co")) {
      loadError = "Koneksi Supabase belum dikonfigurasi pada .env.local.";
    } else {
      const admin = createAdminClient();

      const [{ data: busData, error: busErr }, { data: packagesData, error: pkgErr }] =
        await Promise.all([
          admin
            .from("business_info")
            .select("name, phone, address, max_events_per_day")
            .single(),
          admin
            .from("packages")
            .select("id, name, price, description, includes")
            .eq("is_active", true)
            .order("price", { ascending: true }),
        ]);

      if (busErr) {
        loadError = busErr.message;
      } else {
        business = busData;
      }

      if (pkgErr) {
        loadError = pkgErr.message;
      } else {
        formattedPackages = (packagesData || []).map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
          description: p.description,
          includes: Array.isArray(p.includes) ? p.includes : [],
        }));
      }
    }
  } catch (err: any) {
    loadError = err.message || "Gagal terhubung ke server data studio.";
  }

  const rawPhone = business?.phone?.replace(/\D/g, "") || "";
  const waPhone = rawPhone.startsWith("0") ? `62${rawPhone.slice(1)}` : rawPhone;

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-12">
      <main>
        <BookingStepper
          packages={formattedPackages}
          business={business}
          loadError={loadError}
        />
      </main>

      <footer className="text-center text-xs text-stone-600 mt-8 space-y-1 px-4">
        <div>
          © {new Date().getFullYear()} {business?.name || "WCC Studio"}
        </div>
        {waPhone && business?.phone && (
          <div>
            Butuh konsultasi paket custom?{" "}
            <a
              href={`https://wa.me/${waPhone}`}
              target="_blank"
              rel="noreferrer"
              className="text-rose-700 font-semibold hover:underline"
            >
              WhatsApp {business.phone}
            </a>
          </div>
        )}
      </footer>
    </div>
  );
}
