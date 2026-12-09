import { createClient } from "@/lib/supabase/server";
import { StudioSettingsPanel } from "@/components/settings/studio-settings-panel";

export default async function SettingsPage() {
  const supabase = await createClient();

  const [{ data: business, error: busErr }, { data: staffList, error: staffErr }] = await Promise.all([
    supabase.from("business_info").select("*").single(),
    supabase.from("profiles").select("*").order("created_at", { ascending: true }),
  ]);

  if (busErr && staffErr) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Gagal memuat pengaturan studio: {busErr.message}
      </div>
    );
  }

  const secretKey = process.env.XENDIT_SECRET_KEY || "";
  const xenditConfigured =
    Boolean(secretKey) && !secretKey.includes("mock_key");

  return (
    <StudioSettingsPanel
      business={(business as any) || null}
      staffList={(staffList as any) || []}
      xenditConfigured={xenditConfigured}
    />
  );
}
