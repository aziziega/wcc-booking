export interface PaymentRecord {
  amount: bigint | number;
  status: string;
  paid_at?: string | null;
  created_at?: string;
}

export interface DashboardMetrics {
  totalRevenue: bigint;
  totalBookings: number;
  outstandingBalance: bigint;
  verifiedTransactionsCount: number;
}

export interface MonthlyRevenueData {
  month: string;
  revenue: number;
}

/**
 * Menghitung metrik finansial dashboard murni dari pembayaran yang berstatus 'verified'.
 */
export function calculateDashboardMetrics(
  payments: PaymentRecord[],
  totalBookings: number,
  totalContractValue: bigint = BigInt(0)
): DashboardMetrics {
  const verifiedPayments = payments.filter((p) => p.status === "verified");

  const totalRevenue = verifiedPayments.reduce((acc, p) => {
    return acc + BigInt(p.amount);
  }, BigInt(0));

  const outstandingBalance =
    totalContractValue > totalRevenue ? totalContractValue - totalRevenue : BigInt(0);

  return {
    totalRevenue,
    totalBookings,
    outstandingBalance,
    verifiedTransactionsCount: verifiedPayments.length,
  };
}

/**
 * Mengelompokkan pendapatan verified berdasarkan bulan (YYYY-MM).
 */
export function groupRevenueByMonth(
  payments: PaymentRecord[]
): Record<string, bigint> {
  const result: Record<string, bigint> = {};

  for (const p of payments) {
    if (p.status !== "verified") continue;

    const dateStr = p.paid_at || p.created_at;
    if (!dateStr) continue;

    const monthKey = dateStr.slice(0, 7); // Format: YYYY-MM
    result[monthKey] = (result[monthKey] || BigInt(0)) + BigInt(p.amount);
  }

  return result;
}
