"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Users,
  Package,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth-actions";

interface AdminShellProps {
  studioName: string;
  userRole: string;
  userName: string;
  isOwner: boolean;
  children: React.ReactNode;
}

export function AdminShell({
  studioName,
  userRole,
  userName,
  isOwner,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, ownerOnly: false },
    { href: "/calendar", label: "Kalender Event", icon: CalendarDays, ownerOnly: false },
    { href: "/bookings", label: "Daftar Booking", icon: ClipboardList, ownerOnly: false },
    { href: "/clients", label: "Data Klien", icon: Users, ownerOnly: false },
    { href: "/packages", label: "Paket Layanan", icon: Package, ownerOnly: true },
    { href: "/settings", label: "Pengaturan Studio", icon: Settings, ownerOnly: true },
  ].filter((item) => !item.ownerOnly || isOwner);

  const navContent = (
    <>
      <div>
        <div className="px-2 py-3 border-b border-stone-200 mb-4">
          <h2 className="font-serif font-semibold text-stone-900 tracking-tight text-xl">
            {studioName}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="inline-block h-2 w-2 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-stone-600 capitalize">{userRole}</span>
          </div>
        </div>

        <nav aria-label="Menu utama studio" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-rose-50 text-rose-800 border border-rose-200"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-rose-700" : "text-stone-600"}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-stone-200">
        <div className="mb-3 px-2 text-xs text-stone-600">
          Masuk sebagai:
          <div className="font-semibold text-stone-900 truncate mt-0.5">{userName}</div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 transition"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </form>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#FAF8F5]">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 sticky top-0 z-30">
        <div>
          <span className="font-serif font-semibold text-stone-900 text-lg">{studioName}</span>
          <span className="ml-2 text-xs text-stone-600 capitalize">({userRole})</span>
        </div>
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 min-h-[44px]"
        >
          {mobileMenuOpen ? (
            <>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Tutup</span>
            </>
          ) : (
            <>
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Menu</span>
            </>
          )}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi studio"
        >
          <aside className="w-72 max-w-[85vw] bg-white border-r border-stone-200 p-4 flex flex-col justify-between h-full overflow-y-auto">
            {navContent}
          </aside>
          <button
            type="button"
            aria-label="Tutup menu"
            className="flex-1"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 border-r border-stone-200 bg-white flex-col justify-between p-4 sticky top-0 h-screen">
        {navContent}
      </aside>

      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-x-hidden">{children}</main>
    </div>
  );
}
