import { describe, it, expect } from "vitest";
import { isSlotAvailable } from "../../src/lib/booking-rules";

describe("Slot Availability Engine", () => {
  it("allows booking if active bookings are less than max_events_per_day", () => {
    const available = isSlotAvailable({
      confirmedBookingsCount: 1,
      activeHoldingCount: 0,
      maxEventsPerDay: 2,
    });
    expect(available).toBe(true);
  });

  it("blocks booking if slots are full (confirmed + active hold)", () => {
    const available = isSlotAvailable({
      confirmedBookingsCount: 1,
      activeHoldingCount: 1,
      maxEventsPerDay: 2,
    });
    expect(available).toBe(false);
  });

  it("allows booking when no bookings exist", () => {
    const available = isSlotAvailable({
      confirmedBookingsCount: 0,
      activeHoldingCount: 0,
      maxEventsPerDay: 2,
    });
    expect(available).toBe(true);
  });

  it("blocks booking when confirmed bookings exceed or equal capacity", () => {
    const available = isSlotAvailable({
      confirmedBookingsCount: 3,
      activeHoldingCount: 0,
      maxEventsPerDay: 3,
    });
    expect(available).toBe(false);
  });
});
