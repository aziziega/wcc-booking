"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createClientAction(formData: FormData) {
  const supabase = await createClient();

  const brideName = formData.get("brideName")?.toString().trim();
  const groomName = formData.get("groomName")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const brideInstagram = formData.get("brideInstagram")?.toString().trim();
  const groomInstagram = formData.get("groomInstagram")?.toString().trim();
  const weddingDate = formData.get("weddingDate")?.toString();
  const address = formData.get("address")?.toString().trim();
  const notes = formData.get("notes")?.toString().trim();

  if (!brideName || !groomName || !phone) {
    return { success: false, error: "Nama kedua mempelai dan no. WhatsApp wajib diisi." };
  }

  const { data, error } = await supabase
    .from("clients")
    .insert([
      {
        bride_name: brideName,
        groom_name: groomName,
        phone,
        email: email || null,
        bride_instagram: brideInstagram || null,
        groom_instagram: groomInstagram || null,
        wedding_date: weddingDate || null,
        address: address || null,
        notes: notes || null,
      },
    ])
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message || "Gagal menambahkan data klien." };
  }

  revalidatePath("/clients");
  revalidatePath("/bookings/new");
  return { success: true, clientId: data.id };
}

export async function updateClientAction(clientId: string, formData: FormData) {
  const supabase = await createClient();

  const brideName = formData.get("brideName")?.toString().trim();
  const groomName = formData.get("groomName")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const email = formData.get("email")?.toString().trim();
  const brideInstagram = formData.get("brideInstagram")?.toString().trim();
  const groomInstagram = formData.get("groomInstagram")?.toString().trim();
  const weddingDate = formData.get("weddingDate")?.toString();
  const address = formData.get("address")?.toString().trim();
  const notes = formData.get("notes")?.toString().trim();

  if (!brideName || !groomName || !phone) {
    return { success: false, error: "Nama kedua mempelai dan no. WhatsApp wajib diisi." };
  }

  const { error } = await supabase
    .from("clients")
    .update({
      bride_name: brideName,
      groom_name: groomName,
      phone,
      email: email || null,
      bride_instagram: brideInstagram || null,
      groom_instagram: groomInstagram || null,
      wedding_date: weddingDate || null,
      address: address || null,
      notes: notes || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", clientId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  return { success: true };
}

export async function softDeleteClientAction(clientId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("clients")
    .update({ is_deleted: true, updated_at: new Date().toISOString() })
    .eq("id", clientId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/clients");
  return { success: true };
}
