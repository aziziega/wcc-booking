"use server";

import { createClient } from "@/lib/supabase/server";
import { ADDON_PRESETS, isSlotAvailable } from "@/lib/booking-rules";
import { revalidatePath } from "next/cache";

export async function createInternalBookingAction(formData: FormData) {
  const supabase = await createClient();

  const existingClientId = formData.get("existingClientId")?.toString().trim();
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

  const addonIds = formData.getAll("addonIds").map((v) => v.toString());
  const selectedAddons = ADDON_PRESETS.filter((a) => addonIds.includes(a.id)).map((a) => ({
    name: a.name,
    price: a.price,
  }));

  const totalPriceRaw = formData.get("totalPrice")?.toString().replace(/\D/g, "");
  const dpAmountRaw = formData.get("dpAmount")?.toString().replace(/\D/g, "") || "0";
  const discountAmountRaw = formData.get("discountAmount")?.toString().replace(/\D/g, "") || "0";
  const notes = formData.get("notes")?.toString().trim();
  const bypassWarning = formData.get("bypassWarning")?.toString() === "true";

  if (!eventDate || !totalPriceRaw) {
    return { success: false, error: "Tanggal acara dan total biaya wajib diisi." };
  }

  if (!existingClientId && (!brideName || !groomName || !phone)) {
    return { success: false, error: "Pilih klien yang sudah ada atau isi data pengantin baru." };
  }

  const { data: business } = await supabase
    .from("business_info")
    .select("max_events_per_day")
    .single();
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

  if (!available && !bypassWarning) {
    return {
      success: false,
      needsWarningConfirm: true,
      error: `Kapasitas tim untuk tanggal ${eventDate} sudah mencapai batas (${maxEvents} event). Centang konfirmasi lanjutkan jika tim mencukupi.`,
    };
  }

  let clientId = existingClientId;
  if (!clientId) {
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .insert([
        {
          bride_name: brideName!,
          groom_name: groomName!,
          phone: phone!,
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
    clientId = client.id;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .insert([
      {
        client_id: clientId,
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
        addons: selectedAddons,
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
  revalidatePath("/dashboard");
  return { success: true, bookingId: booking.id };
}

export async function updateBookingAction(bookingId: string, formData: FormData) {
  const supabase = await createClient();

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
  const discountAmountRaw = formData.get("discountAmount")?.toString().replace(/\D/g, "") || "0";
  const notes = formData.get("notes")?.toString().trim();

  if (!eventDate || !totalPriceRaw) {
    return { success: false, error: "Tanggal acara dan total biaya wajib diisi." };
  }

  const { error } = await supabase
    .from("bookings")
    .update({
      package_id: packageId || null,
      event_date: eventDate,
      event_time: eventTime || null,
      event_type: eventType,
      location: location || null,
      venue_name: venueName || null,
      pic_name: picName || null,
      pic_phone: picPhone || null,
      content_preferences: contentPreferences || null,
      total_price: Number(totalPriceRaw),
      discount_amount: Number(discountAmountRaw),
      notes: notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", bookingId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/bookings/${bookingId}`);
  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  return { success: true };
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
  revalidatePath("/dashboard");
  return { success: true };
}

export async function rescheduleBookingAction(bookingId: string, newDate: string) {
  const supabase = await createClient();

  if (!newDate) {
    return { success: false, error: "Pilih tanggal baru untuk reschedule." };
  }

  const { data: business } = await supabase
    .from("business_info")
    .select("max_events_per_day")
    .single();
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
