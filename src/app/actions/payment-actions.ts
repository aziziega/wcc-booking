"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function recordManualPaymentAction(formData: FormData) {
  const supabase = await createClient();

  const bookingId = formData.get("bookingId")?.toString();
  const amountRaw = formData.get("amount")?.toString().replace(/\D/g, "");
  const paymentType = (formData.get("paymentType")?.toString() || "dp") as
    | "dp"
    | "installment"
    | "final";
  const paymentMethod = formData.get("paymentMethod")?.toString() || "Transfer Bank";
  const notes = formData.get("notes")?.toString() || "";
  const proofFile = formData.get("proof") as File | null;
  const verifyImmediately = formData.get("verifyImmediately")?.toString() !== "false";

  if (!bookingId || !amountRaw || Number(amountRaw) <= 0) {
    return { success: false, error: "Nominal pembayaran tidak valid." };
  }

  let proofUrl: string | null = null;

  if (proofFile && proofFile.size > 0) {
    const fileExt = proofFile.name.split(".").pop();
    const fileName = `${bookingId}/${Date.now()}.${fileExt}`;

    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from("payment-proofs")
      .upload(fileName, proofFile, {
        contentType: proofFile.type,
        upsert: true,
      });

    if (uploadErr) {
      return { success: false, error: "Gagal mengunggah bukti transfer: " + uploadErr.message };
    }

    proofUrl = uploadData.path;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const status = verifyImmediately ? "verified" : "pending";

  const { data: payment, error: payErr } = await supabase
    .from("payments")
    .insert([
      {
        booking_id: bookingId,
        amount: Number(amountRaw),
        payment_type: paymentType,
        payment_method: paymentMethod,
        source: "manual",
        status,
        proof_url: proofUrl,
        verified_by: verifyImmediately ? user?.id || null : null,
        paid_at: verifyImmediately ? new Date().toISOString() : null,
        notes: notes || null,
      },
    ])
    .select("id")
    .single();

  if (payErr || !payment) {
    return { success: false, error: "Gagal menyimpan pembayaran: " + payErr?.message };
  }

  if (verifyImmediately) {
    await confirmBookingIfInquiry(supabase, bookingId);
  }

  revalidatePath(`/bookings/${bookingId}`);
  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");

  return { success: true };
}

export async function updateManualPaymentStatusAction(
  paymentId: string,
  bookingId: string,
  newStatus: "verified" | "rejected"
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("payments")
    .update({
      status: newStatus,
      verified_by: user?.id || null,
      paid_at: newStatus === "verified" ? new Date().toISOString() : null,
    })
    .eq("id", paymentId);

  if (error) {
    return { success: false, error: error.message };
  }

  if (newStatus === "verified") {
    await confirmBookingIfInquiry(supabase, bookingId);
  }

  revalidatePath(`/bookings/${bookingId}`);
  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");

  return { success: true };
}

async function confirmBookingIfInquiry(supabase: any, bookingId: string) {
  const { data: booking } = await supabase
    .from("bookings")
    .select("status")
    .eq("id", bookingId)
    .single();

  if (booking && booking.status === "inquiry") {
    await supabase
      .from("bookings")
      .update({
        status: "confirmed",
        holding_expires_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId);
  }
}
