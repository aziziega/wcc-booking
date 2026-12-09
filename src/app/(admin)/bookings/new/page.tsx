import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InternalBookingForm } from "@/components/bookings/internal-booking-form";

export default async function NewBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string }>;
}) {
  const { clientId } = await searchParams;
  const supabase = await createClient();

  const [{ data: packages }, { data: clients }] = await Promise.all([
    supabase
      .from("packages")
      .select("id, name, price")
      .eq("is_active", true)
      .order("price", { ascending: true }),
    supabase
      .from("clients")
      .select("id, bride_name, groom_name, phone")
      .eq("is_deleted", false)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Booking
        </Link>
      </div>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
          Tambah Booking Internal Baru
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Catat jadwal pengantin hasil konsultasi WhatsApp lengkap dengan add-ons dan diskon.
        </p>
      </div>

      <InternalBookingForm
        packages={(packages || []).map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
        }))}
        clients={(clients || []) as any}
        defaultClientId={clientId}
      />
    </div>
  );
}
