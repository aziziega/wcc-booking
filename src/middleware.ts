import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import { evaluateAuthRouteAccess } from "@/lib/auth/setup-guard";

function isMockSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return !url || url.includes("mock.supabase.co");
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isMockSupabaseConfigured()) {
    const response = NextResponse.next({ request });
    const isProtected = ["/dashboard", "/calendar", "/bookings", "/clients", "/packages", "/settings"].some(
      (prefix) => pathname.startsWith(prefix)
    );
    if (isProtected) {
      const redirectUrl = new URL("/login", request.url);
      redirectUrl.searchParams.set("redirect", pathname);
      redirectUrl.searchParams.set("error", "unconfigured");
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  let response = await updateSession(request);

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let ownerCount: number | null = null;
  let isActiveUser = true;

  try {
    const admin = createAdminClient();
    const { count } = await admin
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "owner");
    ownerCount = count ?? 0;

    if (user) {
      const { data: profile } = await admin
        .from("profiles")
        .select("is_active")
        .eq("id", user.id)
        .single();
      if (profile && profile.is_active === false) {
        isActiveUser = false;
      }
    }
  } catch {
    ownerCount = null;
  }

  const guard = evaluateAuthRouteAccess({
    pathname,
    isAuthenticated: Boolean(user),
    ownerCount,
    isActiveUser,
  });

  if (guard.action === "signout_redirect" && guard.destination) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL(guard.destination, request.url));
  }

  if (guard.action === "redirect" && guard.destination) {
    return NextResponse.redirect(new URL(guard.destination, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
