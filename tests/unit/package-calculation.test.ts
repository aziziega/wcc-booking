import { describe, it, expect } from "vitest";
import { formatIDR, calculateTotalWithAddons } from "../../src/lib/currency";

describe("Pricing and Addons Calculation", () => {
  it("formats IDR bigint properly", () => {
    expect(formatIDR(BigInt(15000000))).toBe("Rp 15.000.000");
    expect(formatIDR(BigInt(2000000))).toBe("Rp 2.000.000");
    expect(formatIDR(BigInt(0))).toBe("Rp 0");
  });

  it("calculates package + addons - discount correctly", () => {
    const total = calculateTotalWithAddons(
      BigInt(15000000),
      [{ price: BigInt(1500000) }, { price: BigInt(1000000) }],
      BigInt(500000)
    );
    // 15jt + 1.5jt + 1jt - 500rb = 17jt
    expect(total).toBe(BigInt(17000000));
  });

  it("handles empty addons and zero discount", () => {
    const total = calculateTotalWithAddons(BigInt(8000000), [], BigInt(0));
    expect(total).toBe(BigInt(8000000));
  });
});
