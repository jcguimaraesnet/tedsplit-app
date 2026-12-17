import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import type { ActivityEvent } from "@/lib/domain/types";

// Database schema. Amounts are integer cents (BRL only). Columns are
// snake_case; the property names are what Better Auth and the app read.

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------- Accounts (Better Auth) ----------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  /** Required to use the app; Google sign-ups fill it in on /welcome. */
  pixKey: text("pix_key").notNull().default(""),
  /** One of the ids in src/lib/avatars.ts, or null for the initials. */
  avatar: text("avatar"),
  /** Token of the person's friend link (/friend/<code>). */
  friendCode: text("friend_code").notNull().unique(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", {
      withTimezone: true,
    }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
      withTimezone: true,
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("account_user_idx").on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("verification_identifier_idx").on(t.identifier)],
);

// ---------- Groups ----------

export const groups = pgTable("groups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  createdBy: text("created_by")
    .notNull()
    .references(() => user.id),
  createdAt: createdAt(),
  avatar: text("avatar"),
  simplifyDebts: boolean("simplify_debts").notNull().default(true),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});

export const groupMembers = pgTable(
  "group_members",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    role: text("role", { enum: ["participant", "viewer"] }).notNull(),
    shares: integer("shares").notNull().default(1),
    joinedAt: timestamp("joined_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Join order inside the group: it sets each member's color. */
    position: integer("position").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.groupId, t.userId] }),
    index("group_members_user_idx").on(t.userId),
    check("group_members_shares_check", sql`${t.shares} between 1 and 99`),
  ],
);

export const expenses = pgTable(
  "expenses",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id),
    description: text("description").notNull(),
    amountCents: integer("amount_cents").notNull(),
    /** Expense date, YYYY-MM-DD. */
    date: date("date", { mode: "string" }).notNull(),
    paidBy: text("paid_by")
      .notNull()
      .references(() => user.id),
    createdBy: text("created_by")
      .notNull()
      .references(() => user.id),
    createdAt: createdAt(),
  },
  (t) => [
    index("expenses_group_idx").on(t.groupId),
    check("expenses_amount_check", sql`${t.amountCents} > 0`),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id),
    paidBy: text("paid_by")
      .notNull()
      .references(() => user.id),
    paidTo: text("paid_to")
      .notNull()
      .references(() => user.id),
    amountCents: integer("amount_cents").notNull(),
    recordedBy: text("recorded_by")
      .notNull()
      .references(() => user.id),
    createdAt: createdAt(),
  },
  (t) => [
    index("payments_group_idx").on(t.groupId),
    check("payments_amount_check", sql`${t.amountCents} > 0`),
  ],
);

/**
 * The activity feed. Never trimmed, and with no foreign key to groups: the
 * entries of a deleted group stay readable by its last members.
 */
export const activity = pgTable(
  "activity",
  {
    id: text("id").primaryKey(),
    groupId: text("group_id").notNull(),
    actorId: text("actor_id")
      .notNull()
      .references(() => user.id),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    event: jsonb("event").$type<ActivityEvent>().notNull(),
  },
  (t) => [index("activity_group_idx").on(t.groupId, t.at)],
);

/** What is left of a deleted group: its name and its last members. */
export const deletedGroups = pgTable("deleted_groups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  memberIds: text("member_ids").array().notNull(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------- Friends ----------

/** Mutual friendship, stored once per pair with the ids in order. */
export const friendships = pgTable(
  "friendships",
  {
    userA: text("user_a")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    userB: text("user_b")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [
    primaryKey({ columns: [t.userA, t.userB] }),
    index("friendships_user_b_idx").on(t.userB),
    check("friendships_order_check", sql`${t.userA} < ${t.userB}`),
  ],
);

// ---------- Notices ----------

/** One debt reminder per day per person in each group. */
export const debtReminders = pgTable(
  "debt_reminders",
  {
    groupId: text("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    fromId: text("from_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    toId: text("to_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Day it was sent, YYYY-MM-DD in Brasília. */
    date: date("date", { mode: "string" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.fromId, t.toId, t.date] })],
);

/** A device where the person turned notices on (Web Push). */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("push_subscriptions_endpoint_unique").on(t.endpoint),
    index("push_subscriptions_user_idx").on(t.userId),
  ],
);

/**
 * The person's token for agents (MCP, read only): one per person. Only its
 * SHA-256 is stored; the token itself is shown once, when it is created.
 */
export const agentTokens = pgTable("agent_tokens", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  createdAt: createdAt(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
});
