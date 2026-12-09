import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { formatIDR } from "@/lib/currency";
import { calculateDashboardMetrics, groupRevenueByMonth } from "@/lib/analytics";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { UpcomingEventsTable } from "@/components/dashboard/upcoming-events-table";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user?.id || "")
    .single();

  const isOwner = profile?.role === "owner";

  const [{ data: payments, error: payErr }, { data: bookings, error: bookErr }] = await Promise.all([
    supabase.from("payments").select("amount, status, paid_at, created_at"),
    supabase.from("bookings").select("id, total_price, status, event_date"),
  ]);

  const totalBookingsCount = bookings?.length || 0;
  const totalContractValue = (bookings || []).reduce(
    (sum, b) => sum + BigInt(b.total_price),
    BigInt(0)
  );

  const metrics = calculateDashboardMetrics(
    (payments as any) || [],
    totalBookingsCount,
    totalContractValue
  );

  const revenueByMonth = groupRevenueByMonth((payments as any) || []);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const now = new Date();
  const chartData = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    chartData.push({
      month: label,
      revenue: Number(revenueByMonth[key] || BigInt(0)),
    });
  }

  const today = new Date().toISOString().split("T")[0];
  const { data: upcomingEvents } = await supabase
    .from("bookings")
    .select(`
      id,
      event_date,
      status,
      total_price,
      venue_name,
      location,
      client:clients (
        bride_name,
        groom_name,
        phone
      ),
      package:packages (
        name
      ),
      payments:payments (
        amount,
        status
      )
    `)
    .gte("event_date", today)
    .neq("status", "cancelled")
    .order("event_date", { ascending: true })
    .limit(5);

  const loadError = payErr?.message || bookErr?.message;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Selamat Datang, {profile?.full_name || "Tim WCC"}
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Ringkasan operasional studio, arus kas terverifikasi, dan agenda pernikahan terdekat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50"
          >
            <CalendarDays className="h-4 w-4 text-stone-600" aria-hidden="true" />
            Lihat Kalender
          </Link>
          <Link
            href="/bookings/new"
            className="inline-flex items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 transition"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Booking
          </Link>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          Terjadi kendala saat mengambil data dashboard: {loadError}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isOwner ? (
          <StatCard
            title="Total Pendapatan Riil"
            value={formatIDR(metrics.totalRevenue)}
            description={`${metrics.verifiedTransactionsCount} pembayaran verified`}
            iconName="wallet"
            color="emerald"
          />
        ) : (
          <StatCard
            title="Kapasitas Operasional"
            value="Aktif"
            description="Siap menerima reservasi"
            iconName="shield"
            color="emerald"
          />
        )}

        <StatCard
          title="Total Reservasi Booking"
          value={`${metrics.totalBookings} Event`}
          description="Seluruh agenda tersimpan"
          iconName="calendar"
          color="rose"
        />

        {isOwner ? (
          <StatCard
            title="Sisa Tagihan Tertunda"
            value={formatIDR(metrics.outstandingBalance)}
            description="Tagihan pelunasan berjalan"
            iconName="clock"
            color="amber"
          />
        ) : (
          <StatCard
            title="Event Mendatang"
            value={`${upcomingEvents?.length || 0} Acara`}
            description="Mulai dari hari ini"
            iconName="sparkles"
            color="amber"
          />
        )}

        <StatCard
          title="Agenda Terjadwal"
          value={`${upcomingEvents?.length || 0} Acara`}
          description="Menunggu hari pelaksanaan"
          iconName="camera"
          color="stone"
        />
      </div>

      {isOwner && <RevenueChart data={chartData} />}

      <UpcomingEventsTable events={(upcomingEvents as any) || []} />
    </div>
  );
}
