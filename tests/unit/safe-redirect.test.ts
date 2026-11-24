import { describe, it, expect } from "vitest";
import { safeInternalPath } from "../../src/lib/auth/safe-redirect";

describe("Safe Internal Redirect", () => {
  it("allows clean relative internal paths", () => {
    expect(safeInternalPath("/dashboard")).toBe("/dashboard");
    expect(safeInternalPath("/bookings?status=confirmed")).toBe("/bookings?status=confirmed");
    expect(safeInternalPath("/calendar")).toBe("/calendar");
  });

  it("rejects protocol-relative and external URLs", () => {
    expect(safeInternalPath("//evil.com")).toBe("/dashboard");
    expect(safeInternalPath("https://malicious.com")).toBe("/dashboard");
    expect(safeInternalPath("http://phishing.com/login")).toBe("/dashboard");
    expect(safeInternalPath("javascript:alert(1)")).toBe("/dashboard");
  });

  it("falls back to custom fallback if provided", () => {
    expect(safeInternalPath("//evil.com", "/login")).toBe("/login");
    expect(safeInternalPath(null, "/setup")).toBe("/setup");
    expect(safeInternalPath(undefined, "/custom")).toBe("/custom");
  });
});
