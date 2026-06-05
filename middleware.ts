import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge middleware — the FIRST line of defence for protected routes.
 *
 * It only checks for the *presence* of the session cookie and redirects to
 * /login if it's missing. It deliberately does NOT decrypt or validate the
 * session: the Edge runtime lacks the Node crypto iron-session needs, and
 * middleware has historically been bypassable (CVE-2025-29927).
 *
 * Real authorization happens again in app/(protected)/layout.tsx, which runs
 * on the Node runtime and fully verifies the session. This is defence in
 * depth — never rely on middleware alone.
 */

const COOKIE_NAME = "eligibility_session";

export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has(COOKIE_NAME);
  if (!hasSession) {
    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  // Only guard the protected flow. Everything else (auth pages, api,
  // static assets) is matched out.
  matcher: ["/flow/:path*"],
};
