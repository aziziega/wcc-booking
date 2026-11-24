import { createAdminClient } from "@/lib/supabase/admin";
import { BookingStepper } from "@/components/public-booking/booking-stepper";

export default async function PublicBookingPage() {
  const admin = createAdminClient();

  const { data: business } = await admin
    .from("business_info")
    .select("studio_name, phone, address, instagram, max_events_per_day")
    .single();

  const { data: packages } = await admin
    .from("packages")
    .select("id, name, price, description, features")
    .eq("is_active", true)
    .order("price", { ascending: true });

  const formattedPackages = (packages || []).map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    description: p.description,
    features: Array.isArray(p.features) ? p.features : [],
  }));

  return (
    <div className="min-h-screen bg-slate-50/70 pb-12">
      <main>
        <BookingStepper
          packages={formattedPackages}
          business={business || null}
        />
      </main>

      <footer className="text-center text-xs text-slate-400 mt-8 space-y-1">
        <div>© {new Date().getFullYear()} {business?.studio_name || "WCC Studio"}. All rights reserved.</div>
        <div>
          Butuh bantuan custom package? Hubungi WhatsApp:{" "}
          <a
            href={`https://wa.me/${business?.phone?.replace(/\D/g, "")}`}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 font-semibold hover:underline"
          >
            {business?.phone || "081234567890"}
          </a>
        </div>
      </footer>
    </div>
  );
}
