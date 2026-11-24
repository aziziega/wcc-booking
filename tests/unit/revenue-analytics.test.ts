import { describe, it, expect } from "vitest";
import { calculateDashboardMetrics, groupRevenueByMonth } from "../../src/lib/analytics";

describe("Dashboard Analytics Engine", () => {
  it("calculates revenue strictly from verified payments only", () => {
    const payments = [
      { amount: 2000000n, status: "verified" },
      { amount: 13000000n, status: "pending" },
      { amount: 5000000n, status: "verified" },
      { amount: 1000000n, status: "rejected" },
    ];
    const metrics = calculateDashboardMetrics(payments, 3, 20000000n);
    expect(metrics.totalRevenue).toBe(7000000n);
    expect(metrics.totalBookings).toBe(3);
    expect(metrics.outstandingBalance).toBe(13000000n);
  });

  it("groups revenue by month accurately", () => {
    const payments = [
      { amount: 2000000n, status: "verified", paid_at: "2026-10-15T10:00:00Z" },
      { amount: 3000000n, status: "verified", paid_at: "2026-10-20T10:00:00Z" },
      { amount: 4000000n, status: "verified", paid_at: "2026-11-01T10:00:00Z" },
      { amount: 5000000n, status: "pending", paid_at: "2026-11-02T10:00:00Z" },
    ];
    const grouped = groupRevenueByMonth(payments);
    expect(grouped["2026-10"]).toBe(5000000n);
    expect(grouped["2026-11"]).toBe(4000000n);
  });
});
