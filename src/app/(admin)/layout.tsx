import Link from "next/link";
import { logoutAction } from "@/app/actions/auth-actions";
import { createClient } from "@/lib/supabase/server";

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
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 bg-white flex flex-col justify-between p-4">
        <div>
          <div className="px-2 py-3 border-b border-slate-100 mb-4">
            <h2 className="font-bold text-slate-900 tracking-tight text-lg">{studioName}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500"></span>
              <span className="text-xs text-slate-500 capitalize">{profile?.role || "Admin"}</span>
            </div>
          </div>

          <nav className="space-y-1">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              📊 Dashboard
            </Link>
            <Link
              href="/calendar"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              📅 Kalender Event
            </Link>
            <Link
              href="/bookings"
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              📋 Daftar Booking
            </Link>
            {isOwner && (
              <Link
                href="/packages"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                📦 Paket Layanan
              </Link>
            )}
            {isOwner && (
              <Link
                href="/settings"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                ⚙️ Pengaturan Studio
              </Link>
            )}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <div className="mb-2 px-2 text-xs text-slate-500">
            Masuk sebagai: <br />
            <strong className="text-slate-700">{profile?.full_name || user?.email}</strong>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Keluar (Sign Out)
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
