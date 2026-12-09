"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { safeInternalPath } from "@/lib/auth/safe-redirect";
import { verifyInviteToken } from "@/lib/auth/invite-token";
import { redirect } from "next/navigation";

export interface AuthActionResult {
  success: boolean;
  error?: string;
  redirectTo?: string;
}

export async function setupFirstOwnerAction(formData: FormData): Promise<AuthActionResult> {
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();
  const fullName = formData.get("fullName")?.toString().trim();
  const studioName = formData.get("studioName")?.toString().trim() || "WCC Studio";

  if (!email || !password || !fullName) {
    return { success: false, error: "Nama lengkap, email, dan password wajib diisi." };
  }

  if (password.length < 8) {
    return { success: false, error: "Password minimal 8 karakter." };
  }

  const adminClient = createAdminClient();

  const { count, error: countError } = await adminClient
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "owner");

  if (countError) {
    return { success: false, error: "Gagal memverifikasi status setup studio. Pastikan migrasi database sudah dijalankan." };
  }

  if (count && count > 0) {
    return { success: false, error: "Setup terkunci. Akun Owner sudah ada di sistem." };
  }

  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "owner" },
  });

  if (authError || !authData.user) {
    return { success: false, error: authError?.message || "Gagal membuat akun owner." };
  }

  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: authData.user.id,
    full_name: fullName,
    role: "owner",
    is_active: true,
  });

  if (profileError) {
    return { success: false, error: "Gagal menyimpan profil owner." };
  }

  await adminClient
    .from("business_info")
    .update({ name: studioName })
    .neq("id", "00000000-0000-0000-0000-000000000000");

  return { success: true, redirectTo: "/login?message=setup-success" };
}

export async function joinStaffAction(formData: FormData): Promise<AuthActionResult> {
  const token = formData.get("token")?.toString();
  const password = formData.get("password")?.toString();
  const confirmPassword = formData.get("confirmPassword")?.toString();

  const invite = verifyInviteToken(token);
  if (!invite) {
    return {
      success: false,
      error: "Tautan undangan tidak valid atau sudah kedaluwarsa. Minta link baru ke Owner studio.",
    };
  }

  if (!password || password.length < 8) {
    return { success: false, error: "Password baru minimal 8 karakter." };
  }

  if (password !== confirmPassword) {
    return { success: false, error: "Konfirmasi password tidak cocok." };
  }

  const adminClient = createAdminClient();

  const { data: existingUsers } = await adminClient.auth.admin.listUsers();
  const alreadyRegistered = existingUsers?.users?.find(
    (u) => u.email?.toLowerCase() === invite.email.toLowerCase()
  );

  if (alreadyRegistered) {
    return {
      success: false,
      error: "Akun dengan email undangan ini sudah aktif. Silakan masuk lewat halaman login.",
    };
  }

  const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
    email: invite.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: invite.fullName, role: invite.role },
  });

  if (createErr || !created.user) {
    return { success: false, error: createErr?.message || "Gagal mengaktifkan akun staf." };
  }

  const { error: profErr } = await adminClient.from("profiles").upsert({
    id: created.user.id,
    full_name: invite.fullName,
    role: invite.role,
    is_active: true,
  });

  if (profErr) {
    return { success: false, error: "Gagal menyimpan profil staf." };
  }

  return { success: true, redirectTo: "/login?message=join-success" };
}

export async function loginAction(formData: FormData): Promise<AuthActionResult> {
  const email = formData.get("email")?.toString().trim();
  const password = formData.get("password")?.toString();
  const rawRedirect = formData.get("redirect")?.toString();

  if (!email || !password) {
    return { success: false, error: "Email dan password wajib diisi." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { success: false, error: "Email atau password yang Anda masukkan salah." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_active, role")
    .eq("id", data.user.id)
    .single();

  if (profile && !profile.is_active) {
    await supabase.auth.signOut();
    return {
      success: false,
      error: "Akun Anda telah dinonaktifkan. Silakan hubungi Owner studio.",
    };
  }

  const destination = safeInternalPath(rawRedirect, "/dashboard");
  return { success: true, redirectTo: destination };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
