import { createClient } from "@/lib/supabase/server";
import { formatIDR } from "@/lib/currency";
import { calculateDashboardMetrics, groupRevenueByMonth } from "@/lib/analytics";
import { StatCard } from "@/components/dashboard/stat-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { UpcomingEventsTable } from "@/components/dashboard/upcoming-events-table";

export default async function DashboardPage() {
  const supabase = await createClient();

  // 1. Ambil role user saat ini
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user?.id || "")
    .single();

  const isOwner = profile?.role === "owner";

  // 2. Ambil seluruh payment
  const { data: payments } = await supabase
    .from("payments")
    .select("amount, status, paid_at, created_at");

  // 3. Ambil data bookings
  const { data: bookings } = await supabase
    .from("bookings")
    .select("id, total_price, status, event_date");

  const totalBookingsCount = bookings?.length || 0;
  const totalContractValue = (bookings || []).reduce(
    (sum, b) => sum + BigInt(b.total_price),
    BigInt(0)
  );

  // 4. Hitung metrik finansial riil
  const metrics = calculateDashboardMetrics(
    (payments as any) || [],
    totalBookingsCount,
    totalContractValue
  );

  // 5. Hitung chart 6 bulan terakhir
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

  // 6. Ambil 5 event pernikahan mendatang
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
    .order("event_date", { ascending: true })
    .limit(5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Selamat Datang, {profile?.full_name || "Tim WCC"} 👋
        </h1>
        <p className="text-sm text-slate-500">
          Ringkasan operasional studio, kesehatan arus kas, dan agenda dokumentasi pernikahan.
        </p>
      </div>

      {/* Grid Kartu Metrik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isOwner ? (
          <StatCard
            title="Total Pendapatan Riil"
            value={formatIDR(metrics.totalRevenue)}
            description={`${metrics.verifiedTransactionsCount} pembayaran verified`}
            icon="💰"
            color="emerald"
          />
        ) : (
          <StatCard
            title="Kapasitas Slot Studio"
            value="Siap Terima Jadwal"
            description="Status operasional aktif"
            icon="🛡️"
            color="emerald"
          />
        )}

        <StatCard
          title="Total Reservasi Booking"
          value={`${metrics.totalBookings} Event`}
          description="Seluruh agenda tersimpan"
          icon="📅"
          color="blue"
        />

        {isOwner ? (
          <StatCard
            title="Sisa Tagihan Tertunda"
            value={formatIDR(metrics.outstandingBalance)}
            description="Tagihan pelunasan berjalan"
            icon="⏳"
            color="amber"
          />
        ) : (
          <StatCard
            title="Event Mendatang"
            value={`${upcomingEvents?.length || 0} Acara`}
            description="Mulai dari hari ini"
            icon="💍"
            color="amber"
          />
        )}

        <StatCard
          title="Slot Aktif"
          value={`${upcomingEvents?.length || 0} Terjadwal`}
          description="Agenda siap diliput tim"
          icon="🎥"
          color="indigo"
        />
      </div>

      {/* Grafik Pendapatan (Owner Only) */}
      {isOwner && <RevenueChart data={chartData} />}

      {/* Tabel 5 Event Mendatang */}
      <UpcomingEventsTable events={(upcomingEvents as any) || []} />
    </div>
  );
}
