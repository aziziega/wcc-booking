import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BookingEditForm } from "@/components/bookings/booking-edit-form";

export default async function EditBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (!booking) {
    notFound();
  }

  const { data: packages } = await supabase
    .from("packages")
    .select("id, name, price")
    .eq("is_active", true)
    .order("price", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/bookings/${booking.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Detail Booking
        </Link>
      </div>

      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
          Edit Data Booking
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Perbarui paket, lokasi acara, kontak lapangan, atau penyesuaian biaya.
        </p>
      </div>

      <BookingEditForm
        booking={booking as any}
        packages={(packages || []).map((p) => ({
          id: p.id,
          name: p.name,
          price: Number(p.price),
        }))}
      />
    </div>
  );
}
