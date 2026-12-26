/**
 * How long a sign-in lasts without the person opening the app, in seconds.
 * Every opening starts the count again: Better Auth extends the session in the
 * database (src/lib/auth.ts), and src/proxy.ts extends its cookie.
 */
export const SESSION_LIFETIME = 60 * 60 * 24 * 90;
