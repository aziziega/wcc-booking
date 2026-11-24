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
import { formatIDR } from "@/lib/currency";

interface ChartDataPoint {
  month: string;
  revenue: number;
}

export function RevenueChart({ data }: { data: ChartDataPoint[] }) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
          <p className="font-semibold text-slate-700">{label}</p>
          <p className="font-bold text-blue-600 mt-1">
            {formatIDR(BigInt(payload[0].value))}
          </p>
          <p className="text-[10px] text-slate-400">Total Pembayaran Terverifikasi</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Tren Pendapatan Bulanan (Verified)
          </h3>
          <p className="text-xs text-slate-500">
            Arus kas riil dari pembayaran DP dan Pelunasan yang telah diterima studio.
          </p>
        </div>
        <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
          Owner Only 🔒
        </span>
      </div>

      <div className="h-64 w-full pt-2">
        {data.length === 0 || data.every((d) => d.revenue === 0) ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Belum ada transaksi pembayaran terverifikasi untuk ditampilkan.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `Rp${(val / 1000000).toFixed(0)}jt`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="revenue"
                fill="#2563eb"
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
