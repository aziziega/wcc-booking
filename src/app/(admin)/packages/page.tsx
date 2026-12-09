import { createClient } from "@/lib/supabase/server";
import { PackagesManager } from "@/components/packages/packages-manager";

export default async function PackagesPage() {
  const supabase = await createClient();
  const { data: packages, error } = await supabase
    .from("packages")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Gagal memuat daftar paket layanan: {error.message}
      </div>
    );
  }

  return (
    <PackagesManager
      packages={(packages || []).map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: Number(p.price),
        includes: Array.isArray(p.includes) ? p.includes : [],
        is_active: p.is_active,
      }))}
    />
  );
}
