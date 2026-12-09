"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Lock } from "lucide-react";
import { formatIDR } from "@/lib/currency";

interface ChartDataPoint {
  month: string;
  revenue: number;
}

export function RevenueChart({ data }: { data: ChartDataPoint[] }) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-lg text-xs">
          <p className="font-semibold text-stone-800">{label}</p>
          <p className="font-bold text-rose-700 mt-1">
            {formatIDR(BigInt(payload[0].value))}
          </p>
          <p className="text-[11px] text-stone-600">Pembayaran Terverifikasi</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-stone-900">
            Pendapatan Terverifikasi 6 Bulan Terakhir
          </h2>
          <p className="text-xs text-stone-600">
            Arus kas riil dari pembayaran DP dan pelunasan yang telah masuk ke studio.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md border border-stone-200 self-start sm:self-auto">
          <Lock className="h-3 w-3" aria-hidden="true" />
          Owner Only
        </span>
      </div>

      <div className="h-64 w-full pt-2">
        {data.length === 0 || data.every((d) => d.revenue === 0) ? (
          <div className="flex h-full items-center justify-center text-xs text-stone-600">
            Belum ada transaksi pembayaran terverifikasi untuk ditampilkan pada grafik.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#57534e" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#57534e" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `Rp${(val / 1000000).toFixed(0)}jt`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="revenue"
                fill="#be123c"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
