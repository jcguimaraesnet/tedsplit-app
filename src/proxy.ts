import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";

// A quick check before rendering: without a session cookie, app screens go
// to the opening screen. The real check, against the database, happens when a
// screen or an action reads the signed-in person (src/lib/data/repository.ts).

const PUBLIC_PATHS = [
  "/start",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/friend/",
  "/privacy",
  "/terms",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/start", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icon.svg|apple-icon|pwa-icon|manifest.webmanifest|sw.js|favicon.ico).*)",
  ],
};
