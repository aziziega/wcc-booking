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
  const paymentMethod = formData.get("paymentMethod")?.toString() || "BCA Transfer";
  const notes = formData.get("notes")?.toString() || "";
  const proofFile = formData.get("proof") as File | null;

  if (!bookingId || !amountRaw || Number(amountRaw) <= 0) {
    return { success: false, error: "Nominal pembayaran tidak valid." };
  }

  let proofUrl: string | null = null;

  // Jika ada file bukti transfer diunggah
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

  // Simpan record pembayaran manual
  const { data: payment, error: payErr } = await supabase
    .from("payments")
    .insert([
      {
        booking_id: bookingId,
        amount: Number(amountRaw),
        payment_type: paymentType,
        payment_method: paymentMethod,
        source: "manual",
        status: "verified", // Verifikasi langsung karena diinput oleh tim studio
        proof_url: proofUrl,
        verified_by: user?.id || null,
        paid_at: new Date().toISOString(),
        notes: notes || null,
      },
    ])
    .select("id")
    .single();

  if (payErr || !payment) {
    return { success: false, error: "Gagal menyimpan pembayaran: " + payErr?.message };
  }

  // Jika ini DP dan status booking masih inquiry -> ubah jadi confirmed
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

  revalidatePath(`/bookings/${bookingId}`);
  revalidatePath("/bookings");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");

  return { success: true };
}
