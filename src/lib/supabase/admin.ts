import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Service Role Admin Client.
 * Digunakan KHUSUS untuk background tasks, webhook Xendit, atau bypass RLS server-side.
 * JANGAN PERNAH diekspos ke sisi browser (client-side).
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
