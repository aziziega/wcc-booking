import { describe, it, expect } from "vitest";
import { formatIDR, calculateTotalWithAddons } from "../../src/lib/currency";

describe("Pricing and Addons Calculation", () => {
  it("formats IDR bigint properly", () => {
    expect(formatIDR(15000000n)).toBe("Rp 15.000.000");
    expect(formatIDR(2000000n)).toBe("Rp 2.000.000");
    expect(formatIDR(0n)).toBe("Rp 0");
  });

  it("calculates package + addons - discount correctly", () => {
    const total = calculateTotalWithAddons(
      15000000n,
      [{ price: 1500000n }, { price: 1000000n }],
      500000n
    );
    // 15jt + 1.5jt + 1jt - 500rb = 17jt
    expect(total).toBe(17000000n);
  });

  it("handles empty addons and zero discount", () => {
    const total = calculateTotalWithAddons(8000000n, [], 0n);
    expect(total).toBe(8000000n);
  });
});
