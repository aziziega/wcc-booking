"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { publicBookingSchema, PublicBookingInput } from "@/lib/schemas/public-booking";
import { ADDON_PRESETS, calculateDefaultDp, isSlotAvailable } from "@/lib/booking-rules";
import { createXenditInvoice } from "@/lib/xendit";
import { calculateTotalWithAddons } from "@/lib/currency";

export async function submitPublicBookingAction(rawInput: unknown) {
  const parsed = publicBookingSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Data formulir tidak valid.",
    };
  }

  const data: PublicBookingInput = parsed.data;
  const admin = createAdminClient();

  const { data: business, error: busErr } = await admin
    .from("business_info")
    .select("name, max_events_per_day")
    .single();

  if (busErr) {
    return {
      success: false,
      error: "Sistem database studio belum terhubung. Hubungi admin studio via WhatsApp.",
    };
  }

  const maxEvents = business?.max_events_per_day || 2;

  const { count: confirmedCount } = await admin
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("event_date", data.eventDate)
    .in("status", ["confirmed", "in_progress"]);

  const { count: holdingCount } = await admin
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("event_date", data.eventDate)
    .eq("status", "inquiry")
    .gt("holding_expires_at", new Date().toISOString());

  const available = isSlotAvailable({
    confirmedBookingsCount: confirmedCount || 0,
    activeHoldingCount: holdingCount || 0,
    maxEventsPerDay: maxEvents,
  });

  if (!available) {
    return {
      success: false,
      error: `Slot untuk tanggal ${data.eventDate} sudah penuh (${maxEvents} acara). Silakan pilih tanggal lain.`,
    };
  }

  const { data: pkg, error: pkgErr } = await admin
    .from("packages")
    .select("id, name, price, is_active")
    .eq("id", data.packageId)
    .single();

  if (pkgErr || !pkg || !pkg.is_active) {
    return { success: false, error: "Paket layanan yang dipilih tidak tersedia." };
  }

  const selectedAddons = ADDON_PRESETS.filter((item) => data.addonIds.includes(item.id));
  const totalPrice = calculateTotalWithAddons(
    BigInt(pkg.price),
    selectedAddons.map((a) => ({ price: BigInt(a.price) }))
  );
  const dpAmount = calculateDefaultDp(Number(totalPrice));

  const { data: client, error: clientErr } = await admin
    .from("clients")
    .insert([
      {
        bride_name: data.brideName,
        groom_name: data.groomName,
        phone: data.phone,
        email: data.email || null,
        bride_instagram: data.brideInstagram || null,
        groom_instagram: data.groomInstagram || null,
        wedding_date: data.eventDate,
        address: data.location || null,
      },
    ])
    .select("id")
    .single();

  if (clientErr || !client) {
    return { success: false, error: "Gagal menyimpan data pengantin: " + clientErr?.message };
  }

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  const { data: booking, error: bookingErr } = await admin
    .from("bookings")
    .insert([
      {
        client_id: client.id,
        package_id: pkg.id,
        event_date: data.eventDate,
        event_time: data.eventTime || null,
        event_type: data.eventType,
        location: data.location || null,
        venue_name: data.venueName || null,
        pic_name: data.picName || null,
        pic_phone: data.picPhone || null,
        content_preferences: data.contentPreferences || null,
        status: "inquiry",
        total_price: Number(totalPrice),
        dp_amount: dpAmount,
        discount_amount: 0,
        addons: selectedAddons.map((a) => ({ name: a.name, price: a.price })),
        holding_expires_at: expiresAt,
      },
    ])
    .select("id")
    .single();

  if (bookingErr || !booking) {
    return { success: false, error: "Gagal membuat reservasi: " + bookingErr?.message };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const externalId = `WCC-${booking.id.slice(0, 8)}-DP-${Date.now()}`;

  let invoiceUrl = "";
  try {
    const invoice = await createXenditInvoice({
      externalId,
      amount: dpAmount,
      payerEmail: data.email || undefined,
      description: `DP Booking WCC - ${data.brideName} & ${data.groomName} (${data.eventDate})`,
      invoiceDuration: 1800,
      successRedirectUrl: `${baseUrl}/booking/success?bookingId=${booking.id}`,
      failureRedirectUrl: `${baseUrl}/booking?failed=true`,
    });

    invoiceUrl = invoice.invoiceUrl;

    await admin.from("payments").insert([
      {
        booking_id: booking.id,
        amount: dpAmount,
        payment_type: "dp",
        source: "xendit",
        status: "pending",
        xendit_invoice_id: invoice.id,
        xendit_invoice_url: invoice.invoiceUrl,
        xendit_external_id: externalId,
      },
    ]);
  } catch (err: any) {
    console.error("Xendit Invoice Creation Failed:", err.message);
    invoiceUrl = `${baseUrl}/booking/success?bookingId=${booking.id}&manual=true`;
  }

  return {
    success: true,
    bookingId: booking.id,
    invoiceUrl,
  };
}
