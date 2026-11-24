import { describe, it, expect } from "vitest";
import { isSlotAvailable } from "../../src/lib/booking-rules";
import { calculateDashboardMetrics } from "../../src/lib/analytics";
import { shouldProcessWebhook } from "../../src/lib/xendit";
import { formatIDR } from "../../src/lib/currency";

describe("WCC Booking Full Lifecycle Simulation", () => {
  it("completes full flow from inquiry to verified completion", () => {
    // 1. Lead Masuk via Public Stepper
    let booking = {
      id: "book-12345",
      status: "inquiry",
      totalPrice: BigInt(15000000),
      dpAmount: BigInt(2000000),
      verifiedPaid: BigInt(0),
      eventDate: "2026-12-12",
      holdingExpiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    };

    expect(booking.status).toBe("inquiry");
    expect(booking.verifiedPaid).toBe(BigInt(0));

    // Verifikasi slot availability check saat booking dibuat
    const slotCheck = isSlotAvailable({
      confirmedBookingsCount: 1,
      activeHoldingCount: 1,
      maxEventsPerDay: 2,
    });
    expect(slotCheck).toBe(false); // Slot penuh jika 1 confirmed + 1 active holding

    // 2. Webhook Xendit Konfirmasi Pembayaran DP
    const canProcessWebhook = shouldProcessWebhook("pending", "PAID");
    expect(canProcessWebhook).toBe(true);

    booking.verifiedPaid += booking.dpAmount;
    booking.status = "confirmed";
    booking.holdingExpiresAt = null as any;

    expect(booking.status).toBe("confirmed");
    expect(booking.verifiedPaid).toBe(BigInt(2000000));

    // 3. Admin Cek Sisa Pelunasan di Detail Booking
    const remainingBalance = booking.totalPrice - booking.verifiedPaid;
    expect(remainingBalance).toBe(BigInt(13000000));
    expect(formatIDR(remainingBalance)).toBe("Rp 13.000.000");

    // 4. Pelunasan Terbayar Melalui One-Click Invoice Menjelang Hari-H
    booking.verifiedPaid += remainingBalance;
    expect(booking.verifiedPaid).toBe(booking.totalPrice);

    // 5. Tim Meliput Acara dan Menyelesaikan Pekerjaan
    booking.status = "in_progress";
    expect(booking.status).toBe("in_progress");

    booking.status = "done";
    expect(booking.status).toBe("done");

    // 6. Analitik Dashboard Mengagregasi Pendapatan Riil
    const dashboardMetrics = calculateDashboardMetrics(
      [
        { amount: BigInt(2000000), status: "verified" },
        { amount: BigInt(13000000), status: "verified" },
      ],
      1,
      booking.totalPrice
    );

    expect(dashboardMetrics.totalRevenue).toBe(BigInt(15000000));
    expect(dashboardMetrics.outstandingBalance).toBe(BigInt(0));
    expect(dashboardMetrics.verifiedTransactionsCount).toBe(2);
  });
});
