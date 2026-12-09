import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user?.id || "")
    .single();

  const { data: business } = await supabase
    .from("business_info")
    .select("name")
    .single();

  const studioName = business?.name || "WCC Studio";
  const isOwner = profile?.role === "owner";

  return (
    <AdminShell
      studioName={studioName}
      userRole={profile?.role || "admin"}
      userName={profile?.full_name || user?.email || "Tim Studio"}
      isOwner={isOwner}
    >
      {children}
    </AdminShell>
  );
}
