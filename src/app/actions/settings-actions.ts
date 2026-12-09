"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createInviteToken } from "@/lib/auth/invite-token";
import { revalidatePath } from "next/cache";

export async function updateStudioSettingsAction(formData: FormData) {
  const supabase = await createClient();

  const name = formData.get("name")?.toString().trim();
  const phone = formData.get("phone")?.toString().trim();
  const address = formData.get("address")?.toString().trim();
  const maxEventsRaw = formData.get("maxEventsPerDay")?.toString();

  if (!name) {
    return { success: false, error: "Nama studio wajib diisi." };
  }

  const maxEventsPerDay = Math.min(Math.max(parseInt(maxEventsRaw || "2", 10) || 2, 1), 20);

  const { error } = await supabase
    .from("business_info")
    .update({
      name,
      phone: phone || null,
      address: address || null,
      max_events_per_day: maxEventsPerDay,
      updated_at: new Date().toISOString(),
    })
    .neq("id", "00000000-0000-0000-0000-000000000000");

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/settings");
  revalidatePath("/booking");
  return { success: true };
}

export async function generateStaffInviteLinkAction(formData: FormData) {
  const email = formData.get("email")?.toString().trim();
  const fullName = formData.get("fullName")?.toString().trim();

  if (!email || !fullName) {
    return { success: false, error: "Nama lengkap dan email staf wajib diisi." };
  }

  const token = createInviteToken({
    email,
    fullName,
    role: "admin",
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const inviteUrl = `${baseUrl}/join?token=${encodeURIComponent(token)}`;

  return {
    success: true,
    inviteUrl,
    message: "Link aktivasi staf berlaku 24 jam dan siap disalin untuk dikirim ke staf.",
  };
}

export async function toggleStaffStatusAction(userId: string, currentStatus: boolean) {
  const adminClient = createAdminClient();

  const { error } = await adminClient
    .from("profiles")
    .update({ is_active: !currentStatus, updated_at: new Date().toISOString() })
    .eq("id", userId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/settings");
  return { success: true };
}
