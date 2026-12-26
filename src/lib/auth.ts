import { randomBytes } from "node:crypto";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { SESSION_LIFETIME } from "@/lib/session-lifetime";

// Login with e-mail and password, and with Google when its credentials exist.
// Sessions live in Postgres. Accounts with the same e-mail are joined only
// when that e-mail is verified on both sides (Better Auth's
// requireLocalEmailVerified, on by default).

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Whether the "Continuar com Google" button is offered. */
export const googleEnabled = Boolean(googleClientId && googleClientSecret);

/** 128 bits of randomness, so friend links cannot be guessed. */
export function newFriendCode() {
  return randomBytes(16).toString("base64url");
}

export const auth = betterAuth({
  appName: "Ted Split",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  // Extended at most once a day, whenever a screen is opened.
  session: { expiresIn: SESSION_LIFETIME, updateAge: 60 * 60 * 24 },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // The account works right away; verification matters for joining a
    // Google account with the same e-mail.
    requireEmailVerification: false,
    // A new password ends every session, including one opened by someone who
    // signed up with this e-mail before its owner.
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Trocar a senha do Ted Split",
        text: `Para criar uma senha nova, abra este link:\n\n${url}\n\nSe não foi você que pediu, ignore este e-mail.`,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    // Whoever confirms the e-mail owns the account: every earlier session ends
    // (someone else may have signed up with it). The person confirming gets a
    // new session right after, from autoSignInAfterVerification.
    afterEmailVerification: async (user) => {
      await db.delete(schema.session).where(eq(schema.session.userId, user.id));
    },
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Confirme seu e-mail no Ted Split",
        text: `Para confirmar seu e-mail, abra este link:\n\n${url}`,
      });
    },
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  account: {
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },
  user: {
    additionalFields: {
      pixKey: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      avatar: { type: "string", required: false, input: true },
      friendCode: { type: "string", required: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, friendCode: newFriendCode() },
        }),
      },
    },
  },
  advanced: {
    // Caddy, in front of the app, passes the visitor's IP here; the login
    // rate limit counts attempts per IP.
    ipAddress: { ipAddressHeaders: ["x-forwarded-for"] },
  },
  plugins: [nextCookies()],
});
