"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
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

  const maxEventsPerDay = parseInt(maxEventsRaw || "2", 10) || 2;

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
  return { success: true };
}

/**
 * Buat link undangan staf sekali pakai
 */
export async function createStaffInviteAction(formData: FormData) {
  const email = formData.get("email")?.toString().trim();
  const fullName = formData.get("fullName")?.toString().trim();
  const role = formData.get("role")?.toString() || "admin";

  if (!email || !fullName) {
    return { success: false, error: "Nama dan email staf wajib diisi." };
  }

  const adminClient = createAdminClient();

  // Create or invite auth user
  const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName, role },
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Upsert profile as active admin
  if (data?.user) {
    await adminClient.from("profiles").upsert({
      id: data.user.id,
      full_name: fullName,
      role: role as "owner" | "admin",
      is_active: true,
    });
  }

  revalidatePath("/settings");
  return { success: true, message: "Undangan staf telah dibuat dan dikirim ke email." };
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
