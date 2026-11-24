import { describe, it, expect } from "vitest";
import { calculateDashboardMetrics, groupRevenueByMonth } from "../../src/lib/analytics";

describe("Dashboard Analytics Engine", () => {
  it("calculates revenue strictly from verified payments only", () => {
    const payments = [
      { amount: BigInt(2000000), status: "verified" },
      { amount: BigInt(13000000), status: "pending" },
      { amount: BigInt(5000000), status: "verified" },
      { amount: BigInt(1000000), status: "rejected" },
    ];
    const metrics = calculateDashboardMetrics(payments, 3, BigInt(20000000));
    expect(metrics.totalRevenue).toBe(BigInt(7000000));
    expect(metrics.totalBookings).toBe(3);
    expect(metrics.outstandingBalance).toBe(BigInt(13000000));
  });

  it("groups revenue by month accurately", () => {
    const payments = [
      { amount: BigInt(2000000), status: "verified", paid_at: "2026-10-15T10:00:00Z" },
      { amount: BigInt(3000000), status: "verified", paid_at: "2026-10-20T10:00:00Z" },
      { amount: BigInt(4000000), status: "verified", paid_at: "2026-11-01T10:00:00Z" },
      { amount: BigInt(5000000), status: "pending", paid_at: "2026-11-02T10:00:00Z" },
    ];
    const grouped = groupRevenueByMonth(payments);
    expect(grouped["2026-10"]).toBe(BigInt(5000000));
    expect(grouped["2026-11"]).toBe(BigInt(4000000));
  });
});
