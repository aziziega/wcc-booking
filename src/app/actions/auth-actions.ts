"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { safeInternalPath } from "@/lib/auth/safe-redirect";
import { redirect } from "next/navigation";

export interface AuthActionResult {
  success: boolean;
  error?: string;
  redirectTo?: string;
}

/**
 * Setup Owner Pertama Kali (Zero-Knowledge)
 * Hanya boleh dijalankan jika belum ada record dengan role 'owner' di tabel profiles.
 */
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

  // 1. Cek apakah sudah ada akun Owner di sistem
  const { count, error: countError } = await adminClient
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "owner");

  if (countError) {
    return { success: false, error: "Gagal memverifikasi status setup studio." };
  }

  if (count && count > 0) {
    return { success: false, error: "Setup terkunci. Akun Owner sudah ada di sistem." };
  }

  // 2. Buat akun Auth user
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "owner" },
  });

  if (authError || !authData.user) {
    return { success: false, error: authError?.message || "Gagal membuat akun owner." };
  }

  // 3. Simpan profil dan update data studio
  const { error: profileError } = await adminClient.from("profiles").upsert({
    id: authData.user.id,
    full_name: fullName,
    role: "owner",
    is_active: true,
  });

  if (profileError) {
    return { success: false, error: "Gagal menyimpan profil owner." };
  }

  await adminClient.from("business_info").update({ name: studioName }).neq("id", "00000000-0000-0000-0000-000000000000");

  return { success: true, redirectTo: "/login?message=setup-success" };
}

/**
 * Login Akun (Owner & Staff)
 */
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

  // Cek apakah akun aktif
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_active, role")
    .eq("id", data.user.id)
    .single();

  if (profile && !profile.is_active) {
    await supabase.auth.signOut();
    return { success: false, error: "Akun Anda telah dinonaktifkan. Silakan hubungi Owner studio." };
  }

  const destination = safeInternalPath(rawRedirect, "/dashboard");
  return { success: true, redirectTo: destination };
}

/**
 * Logout
 */
export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
