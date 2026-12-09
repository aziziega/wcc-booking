export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/calendar",
  "/bookings",
  "/clients",
  "/packages",
  "/settings",
];

export interface RouteGuardInput {
  pathname: string;
  isAuthenticated: boolean;
  ownerCount: number | null;
  isActiveUser: boolean;
}

export interface RouteGuardResult {
  action: "allow" | "redirect" | "signout_redirect";
  destination?: string;
}

export function evaluateAuthRouteAccess({
  pathname,
  isAuthenticated,
  ownerCount,
  isActiveUser,
}: RouteGuardInput): RouteGuardResult {
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  // Lockout /setup once an owner exists, or redirect protected/login routes to /setup when ownerCount === 0
  if (ownerCount === 0 && pathname !== "/setup" && (isProtected || pathname === "/login")) {
    return { action: "redirect", destination: "/setup" };
  }

  if (ownerCount !== null && ownerCount > 0 && pathname === "/setup") {
    return { action: "redirect", destination: isAuthenticated ? "/dashboard" : "/login" };
  }

  if (isProtected && !isAuthenticated) {
    return {
      action: "redirect",
      destination: `/login?redirect=${encodeURIComponent(pathname)}`,
    };
  }

  if (isAuthenticated && !isActiveUser && (isProtected || pathname === "/login")) {
    return { action: "signout_redirect", destination: "/login?error=inactive" };
  }

  if (isAuthenticated && (pathname === "/login" || pathname === "/setup")) {
    return { action: "redirect", destination: "/dashboard" };
  }

  return { action: "allow" };
}
