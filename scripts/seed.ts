// Fills the local database with the example data in seed-data.ts, for
// development and the Playwright tests: pnpm db:seed (pnpm db:reset starts
// from an empty database).
//
// Every example person signs in with their e-mail and the test password
// below. Development and tests only: the script refuses to touch a database
// that already has data, and never runs against production.

import { hashPassword } from "better-auth/crypto";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as s from "../src/lib/db/schema";
import { friendshipsFromGroups } from "../src/lib/domain/friends";
import { createSeedData } from "./seed-data";

export const SEED_PASSWORD = "senha-de-teste";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
if (
  process.env.NODE_ENV === "production" ||
  process.env.BETTER_AUTH_URL?.startsWith("https://tedsplit.app")
) {
  throw new Error("The seed is for development and tests only.");
}

async function main(databaseUrl: string) {
  const client = postgres(databaseUrl, { max: 1, onnotice: () => {} });
  const db = drizzle(client, { schema: s });
  try {
    const existing = await db.select({ id: s.user.id }).from(s.user).limit(1);
    if (existing.length > 0) {
      console.log(
        "The database already has data. Use pnpm db:reset to start over.",
      );
      return;
    }
    const data = createSeedData();
    const password = await hashPassword(SEED_PASSWORD);
    const day = (iso: string) => new Date(iso);

    await db.transaction(async (tx) => {
      await tx.insert(s.user).values(
        data.users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          emailVerified: true,
          pixKey: u.pixKey,
          avatar: u.avatar,
          friendCode: u.friendCode,
        })),
      );
      await tx.insert(s.account).values(
        data.users.map((u) => ({
          id: `acc-${u.id}`,
          accountId: u.id,
          providerId: "credential",
          userId: u.id,
          password,
        })),
      );
      await tx.insert(s.groups).values(
        data.groups.map((g) => ({
          id: g.id,
          name: g.name,
          createdBy: g.createdBy,
          createdAt: day(g.createdAt),
          avatar: g.avatar,
          simplifyDebts: g.simplifyDebts,
          archivedAt: g.archivedAt ? day(g.archivedAt) : null,
        })),
      );
      await tx.insert(s.groupMembers).values(
        data.groups.flatMap((g) =>
          g.members.map((m, position) => ({
            groupId: g.id,
            userId: m.userId,
            role: m.role,
            shares: m.shares,
            joinedAt: day(m.joinedAt),
            position,
          })),
        ),
      );
      await tx
        .insert(s.expenses)
        .values(
          data.expenses.map((e) => ({ ...e, createdAt: day(e.createdAt) })),
        );
      await tx
        .insert(s.payments)
        .values(
          data.payments.map((p) => ({ ...p, createdAt: day(p.createdAt) })),
        );
      await tx
        .insert(s.activity)
        .values(data.activity.map((a) => ({ ...a, at: day(a.at) })));
      // Everyone who shares a group is friends, as in the app.
      await tx.insert(s.friendships).values(
        friendshipsFromGroups(data.groups).map((f) => ({
          userA: f.userIds[0],
          userB: f.userIds[1],
          createdAt: day(f.createdAt),
        })),
      );
    });
    console.log(
      `Seeded ${data.users.length} people and ${data.groups.length} groups. Password: ${SEED_PASSWORD}`,
    );
  } finally {
    await client.end();
  }
}

main(url).catch((error) => {
  console.error(error);
  process.exit(1);
});
