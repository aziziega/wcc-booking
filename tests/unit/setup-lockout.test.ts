import { describe, it, expect } from "vitest";
import { evaluateAuthRouteAccess } from "../../src/lib/auth/setup-guard";
import { createInviteToken, verifyInviteToken } from "../../src/lib/auth/invite-token";

describe("Setup Wizard Lockout & Route Guard", () => {
  it("redirects protected and login routes to /setup when ownerCount is 0", () => {
    expect(
      evaluateAuthRouteAccess({
        pathname: "/login",
        isAuthenticated: false,
        ownerCount: 0,
        isActiveUser: true,
      })
    ).toEqual({ action: "redirect", destination: "/setup" });

    expect(
      evaluateAuthRouteAccess({
        pathname: "/dashboard",
        isAuthenticated: false,
        ownerCount: 0,
        isActiveUser: true,
      })
    ).toEqual({ action: "redirect", destination: "/setup" });
  });

  it("blocks /setup once an owner already exists", () => {
    expect(
      evaluateAuthRouteAccess({
        pathname: "/setup",
        isAuthenticated: false,
        ownerCount: 1,
        isActiveUser: true,
      })
    ).toEqual({ action: "redirect", destination: "/login" });
  });

  it("signs out and blocks deactivated staff on protected routes", () => {
    expect(
      evaluateAuthRouteAccess({
        pathname: "/bookings",
        isAuthenticated: true,
        ownerCount: 1,
        isActiveUser: false,
      })
    ).toEqual({ action: "signout_redirect", destination: "/login?error=inactive" });
  });

  it("signs and verifies time-limited staff invite tokens", () => {
    const token = createInviteToken({
      email: "admin@studio.com",
      fullName: "Rani Admin",
      role: "admin",
    });
    const decoded = verifyInviteToken(token);
    expect(decoded?.email).toBe("admin@studio.com");
    expect(decoded?.fullName).toBe("Rani Admin");
    expect(verifyInviteToken(token + "tamper")).toBeNull();
  });
});
