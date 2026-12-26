import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { SESSION_LIFETIME } from "@/lib/session-lifetime";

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

/** Better Auth's session cookie, on HTTPS and on plain HTTP (development). */
const SESSION_COOKIES = [
  "__Secure-better-auth.session_token",
  "better-auth.session_token",
];

/**
 * Gives the session cookie its full lifetime again. Better Auth extends the
 * session in the database when a screen is opened, but a Server Component
 * can't set cookies, so without this the browser would drop the cookie a fixed
 * time after signing in, however often the app is used. Only when a page is
 * opened: Server Actions, like signing out, set the cookie themselves.
 */
function renewSessionCookie(request: NextRequest, response: NextResponse) {
  const opensPage =
    request.method === "GET" &&
    request.headers.get("accept")?.includes("text/html");
  if (!opensPage) return response;
  for (const name of SESSION_COOKIES) {
    const value = request.cookies.get(name)?.value;
    if (!value) continue;
    response.cookies.set(name, value, {
      httpOnly: true,
      maxAge: SESSION_LIFETIME,
      path: "/",
      sameSite: "lax",
      secure: name.startsWith("__Secure-"),
    });
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/start", request.url));
  }
  return renewSessionCookie(request, NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icon.svg|apple-icon|pwa-icon|manifest.webmanifest|sw.js|favicon.ico).*)",
  ],
};
