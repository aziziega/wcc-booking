"use server";

import { createClient } from "@/lib/supabase/server";
import { isSlotAvailable } from "@/lib/booking-rules";
import { revalidatePath } from "next/cache";

export async function createInternalBookingAction(formData: FormData) {
  const supabase = await createClient();

  const brideName = formData.get("brideName")?.toString().trim();
  const groomName = formData.get("groomName")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const brideIg = formData.get("brideInstagram")?.toString().trim();
  const groomIg = formData.get("groomInstagram")?.toString().trim();

  const packageId = formData.get("packageId")?.toString();
  const eventDate = formData.get("eventDate")?.toString();
  const eventTime = formData.get("eventTime")?.toString();
  const eventType = (formData.get("eventType")?.toString() || "full_day") as
    | "akad"
    | "resepsi"
    | "lamaran"
    | "full_day"
    | "other";
  const location = formData.get("location")?.toString().trim();
  const venueName = formData.get("venueName")?.toString().trim();
  const picName = formData.get("picName")?.toString().trim();
  const picPhone = formData.get("picPhone")?.toString().trim();
  const contentPreferences = formData.get("contentPreferences")?.toString().trim();

  const totalPriceRaw = formData.get("totalPrice")?.toString().replace(/\D/g, "");
  const dpAmountRaw = formData.get("dpAmount")?.toString().replace(/\D/g, "") || "0";
  const discountAmountRaw = formData.get("discountAmount")?.toString().replace(/\D/g, "") || "0";
  const notes = formData.get("notes")?.toString().trim();

  if (!brideName || !groomName || !phone || !eventDate || !totalPriceRaw) {
    return { success: false, error: "Data pengantin, no. HP, tanggal, dan harga wajib diisi." };
  }

  // 1. Cek slot availability
  const { data: business } = await supabase.from("business_info").select("max_events_per_day").single();
  const maxEvents = business?.max_events_per_day || 2;

  const { count: confirmedCount } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("event_date", eventDate)
    .in("status", ["confirmed", "in_progress"]);

  const { count: holdingCount } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("event_date", eventDate)
    .eq("status", "inquiry")
    .gt("holding_expires_at", new Date().toISOString());

  const available = isSlotAvailable({
    confirmedBookingsCount: confirmedCount || 0,
    activeHoldingCount: holdingCount || 0,
    maxEventsPerDay: maxEvents,
  });

  if (!available) {
    return { success: false, error: `Kapasitas slot untuk tanggal ${eventDate} sudah penuh (${maxEvents} event).` };
  }

  // 2. Insert Client
  const { data: client, error: clientError } = await supabase
    .from("clients")
    .insert([
      {
        bride_name: brideName,
        groom_name: groomName,
        phone,
        email: email || null,
        bride_instagram: brideIg || null,
        groom_instagram: groomIg || null,
        wedding_date: eventDate,
        address: location || null,
      },
    ])
    .select("id")
    .single();

  if (clientError || !client) {
    return { success: false, error: clientError?.message || "Gagal menyimpan data pengantin." };
  }

  // 3. Insert Booking
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert([
      {
        client_id: client.id,
        package_id: packageId || null,
        event_date: eventDate,
        event_time: eventTime || null,
        event_type: eventType,
        location: location || null,
        venue_name: venueName || null,
        pic_name: picName || null,
        pic_phone: picPhone || null,
        content_preferences: contentPreferences || null,
        status: "inquiry",
        total_price: Number(totalPriceRaw),
        dp_amount: Number(dpAmountRaw),
        discount_amount: Number(discountAmountRaw),
        notes: notes || null,
        created_by: user?.id || null,
      },
    ])
    .select("id")
    .single();

  if (bookingError || !booking) {
    return { success: false, error: bookingError?.message || "Gagal membuat reservasi booking." };
  }

  revalidatePath("/bookings");
  revalidatePath("/calendar");
  return { success: true, bookingId: booking.id };
}

export async function updateBookingStatusAction(bookingId: string, status: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", bookingId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/bookings/${bookingId}`);
  revalidatePath("/bookings");
  revalidatePath("/calendar");
  return { success: true };
}

export async function rescheduleBookingAction(bookingId: string, newDate: string) {
  const supabase = await createClient();

  if (!newDate) {
    return { success: false, error: "Pilih tanggal baru untuk reschedule." };
  }

  // Cek ketersediaan di tanggal baru
  const { data: business } = await supabase.from("business_info").select("max_events_per_day").single();
  const maxEvents = business?.max_events_per_day || 2;

  const { count: confirmedCount } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("event_date", newDate)
    .in("status", ["confirmed", "in_progress"]);

  if ((confirmedCount || 0) >= maxEvents) {
    return { success: false, error: `Tanggal baru (${newDate}) sudah penuh.` };
  }

  const { error } = await supabase
    .from("bookings")
    .update({ event_date: newDate, updated_at: new Date().toISOString() })
    .eq("id", bookingId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/bookings/${bookingId}`);
  revalidatePath("/bookings");
  revalidatePath("/calendar");
  return { success: true };
}
