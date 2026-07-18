import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = [
  "/dashboard",
  "/resume",
  "/cover-letter",
  "/jobs",
  "/settings",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = !!request.cookies.get("refresh_token")?.value;

  const isProtected = protectedRoutes.some((route) =>
    pathname === route || pathname.startsWith(`${route}/`)
  );
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Intentionally no "authRoutes -> redirect to /dashboard" block here.
  // The refresh_token cookie's *presence* doesn't mean it's still valid —
  // only the backend /me/ check can confirm that. Trusting the cookie here
  // caused a redirect loop for expired sessions (login -> dashboard ->
  // 401 -> refresh fails -> login -> dashboard -> ...).
  // The login page itself redirects away client-side once useAuth()
  // confirms a real, live session.

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/resume/:path*",
    "/cover-letter/:path*",
    "/jobs/:path*",
    "/settings/:path*",
    "/reset-password/:path*",
  ],
};