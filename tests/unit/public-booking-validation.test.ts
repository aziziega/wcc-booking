import { describe, it, expect } from "vitest";
import { publicBookingSchema } from "../../src/lib/schemas/public-booking";

describe("Public Booking Form Validation", () => {
  it("requires bride and groom names, valid phone, and legal agreement", () => {
    const result = publicBookingSchema.safeParse({
      brideName: "Tari",
      groomName: "Fauzi",
      phone: "081234567890",
      eventDate: "2026-12-12",
      packageId: "b017f85e-65f6-492e-a342-99bb99dd99aa",
      legalAgreed: true,
    });
    expect(result.success).toBe(true);
  });

  it("fails if legal agreement checkbox is unchecked", () => {
    const result = publicBookingSchema.safeParse({
      brideName: "Tari",
      groomName: "Fauzi",
      phone: "081234567890",
      eventDate: "2026-12-12",
      packageId: "b017f85e-65f6-492e-a342-99bb99dd99aa",
      legalAgreed: false,
    });
    expect(result.success).toBe(false);
  });

  it("fails if required fields are missing", () => {
    const result = publicBookingSchema.safeParse({
      brideName: "",
      groomName: "",
      phone: "",
      eventDate: "",
      legalAgreed: true,
    });
    expect(result.success).toBe(false);
  });
});
