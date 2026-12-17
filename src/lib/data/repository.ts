import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { friendPair, sameFriendship } from "@/lib/domain/friends";
import type {
  ActivityEntry,
  ActivityEvent,
  DebtReminder,
  DeletedGroup,
  Expense,
  Friendship,
  Group,
  Member,
  Payment,
  User,
} from "@/lib/domain/types";
import { createSeedData } from "./seed";

// Prototype: data lives in memory, in the server process, and goes back to the
// seed when the server restarts. This module is the only way into the data, so it
// can be swapped for Postgres (Drizzle) without touching the screens.

export type Database = {
  users: User[];
  groups: Group[];
  expenses: Expense[];
  payments: Payment[];
  /** The activity feed is never trimmed: entries outlive deleted expenses and groups. */
  activity: ActivityEntry[];
  deletedGroups: DeletedGroup[];
  friendships: Friendship[];
  reminders: DebtReminder[];
};

const globalStore = globalThis as unknown as { __tedsplit?: Database };

function db(): Database {
  globalStore.__tedsplit ??= createSeedData();
  // A store created by an older version of this file, kept alive across hot
  // reloads, may miss newer collections.
  globalStore.__tedsplit.deletedGroups ??= [];
  globalStore.__tedsplit.friendships ??= [];
  globalStore.__tedsplit.reminders ??= [];
  for (const u of globalStore.__tedsplit.users) {
    u.friendCode ??= randomBytes(16).toString("base64url");
  }
  for (const a of globalStore.__tedsplit.activity) {
    // Older stores call deleting a payment "payment-undone".
    if ((a.event.type as string) === "payment-undone") {
      a.event = { ...a.event, type: "payment-deleted" } as ActivityEvent;
    }
  }
  return globalStore.__tedsplit;
}

/** Marks the read as dynamic: data changes with every action. */
async function read<T>(fn: (d: Database) => T): Promise<T> {
  await connection();
  return structuredClone(fn(db()));
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function now(): string {
  return new Date().toISOString();
}

function log(groupId: string, actorId: string, event: ActivityEvent) {
  db().activity.push({ id: newId("a"), groupId, actorId, at: now(), event });
}

// ---------- Session (prototype: always the same person) ----------

export const CURRENT_USER_ID = "u-ana";

export function currentUser(): Promise<User> {
  return read((d) => {
    const u = d.users.find((x) => x.id === CURRENT_USER_ID);
    if (!u) throw new Error("Current user not found");
    return u;
  });
}

// ---------- Reads ----------

export function usersById(): Promise<Record<string, User>> {
  return read((d) => Object.fromEntries(d.users.map((u) => [u.id, u])));
}

export function groupsOfUser(userId: string): Promise<Group[]> {
  return read((d) =>
    d.groups
      .filter((g) => g.members.some((m) => m.userId === userId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export function findGroup(groupId: string): Promise<Group | null> {
  return read((d) => d.groups.find((g) => g.id === groupId) ?? null);
}

export function groupExpenses(groupId: string): Promise<Expense[]> {
  return read((d) =>
    d.expenses
      .filter((e) => e.groupId === groupId)
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          b.createdAt.localeCompare(a.createdAt),
      ),
  );
}

export function findExpense(expenseId: string): Promise<Expense | null> {
  return read((d) => d.expenses.find((e) => e.id === expenseId) ?? null);
}

export function groupPayments(groupId: string): Promise<Payment[]> {
  return read((d) =>
    d.payments
      .filter((p) => p.groupId === groupId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

// ---------- Friends ----------

/** The person's friends, by name. */
export function friendsOf(userId: string): Promise<User[]> {
  return read((d) => {
    const ids = new Set(
      d.friendships
        .filter((f) => f.userIds.includes(userId))
        .map((f) => (f.userIds[0] === userId ? f.userIds[1] : f.userIds[0])),
    );
    return d.users
      .filter((u) => ids.has(u.id))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  });
}

export function areFriends(a: string, b: string): Promise<boolean> {
  return read((d) => d.friendships.some((f) => sameFriendship(f, a, b)));
}

export function findUserByFriendCode(code: string): Promise<User | null> {
  // Exact match: friend codes are case-sensitive random tokens.
  return read((d) => d.users.find((u) => u.friendCode === code) ?? null);
}

export function findPayment(paymentId: string): Promise<Payment | null> {
  return read((d) => d.payments.find((p) => p.id === paymentId) ?? null);
}

export type FeedEntry = ActivityEntry & {
  groupName: string;
  /** The group as it is now, or null when it was deleted. */
  group: Group | null;
};

/**
 * The user's feed across all groups: every group they belong to (archived
 * ones included) and every deleted group they belonged to when it was deleted.
 */
export function userFeed(userId: string): Promise<FeedEntry[]> {
  return read((d) => {
    const live = new Map(
      d.groups
        .filter((g) => g.members.some((m) => m.userId === userId))
        .map((g) => [g.id, g]),
    );
    const deleted = new Map(
      d.deletedGroups
        .filter((g) => g.memberIds.includes(userId))
        .map((g) => [g.id, g]),
    );
    return d.activity
      .filter((a) => live.has(a.groupId) || deleted.has(a.groupId))
      .sort((a, b) => b.at.localeCompare(a.at))
      .map((a) => {
        const group = live.get(a.groupId) ?? null;
        return {
          ...a,
          group,
          groupName: group?.name ?? deleted.get(a.groupId)?.name ?? "",
        };
      });
  });
}

// ---------- Writes ----------

function groupOrThrow(groupId: string): Group {
  const g = db().groups.find((x) => x.id === groupId);
  if (!g) throw new Error("Group not found");
  return g;
}

export async function createGroup(input: {
  name: string;
  avatar: string;
  createdBy: string;
}): Promise<Group> {
  await connection();
  const group: Group = {
    id: newId("g"),
    name: input.name,
    createdBy: input.createdBy,
    createdAt: now(),
    avatar: input.avatar,
    simplifyDebts: true,
    archivedAt: null,
    members: [
      {
        userId: input.createdBy,
        role: "participant",
        shares: 1,
        joinedAt: now(),
      },
    ],
  };
  db().groups.push(group);
  log(group.id, input.createdBy, { type: "group-created" });
  return structuredClone(group);
}

/**
 * Adds the actor's friends to the group as viewers, with 1 share kept for when
 * someone adds them to the split, so adding people never changes a balance.
 * Everyone in the group then becomes friends with everyone else. Callers must
 * check first that each person is a friend of the actor.
 */
export async function addMembers(
  groupId: string,
  actorId: string,
  userIds: string[],
) {
  await connection();
  const g = groupOrThrow(groupId);
  for (const userId of userIds) {
    if (g.members.some((m) => m.userId === userId)) continue;
    g.members.push({ userId, role: "viewer", shares: 1, joinedAt: now() });
    log(groupId, actorId, { type: "member-added", userId });
  }
  for (const m of g.members) {
    for (const n of g.members) {
      if (m.userId < n.userId) befriendNow(m.userId, n.userId);
    }
  }
}

export async function saveSplit(
  groupId: string,
  actorId: string,
  members: Pick<Member, "userId" | "role" | "shares">[],
  simplifyDebts: boolean,
) {
  await connection();
  const g = groupOrThrow(groupId);
  const next = new Map(members.map((m) => [m.userId, m]));

  const splitChanged = g.members.some((m) => {
    const n = next.get(m.userId);
    return (
      n &&
      (n.role !== m.role || (n.role === "participant" && n.shares !== m.shares))
    );
  });

  g.members = g.members.map((m) => {
    const n = next.get(m.userId);
    return n ? { ...m, role: n.role, shares: n.shares } : m;
  });
  if (splitChanged) log(groupId, actorId, { type: "split-changed" });

  if (g.simplifyDebts !== simplifyDebts) {
    g.simplifyDebts = simplifyDebts;
    log(groupId, actorId, { type: "simplify-changed", enabled: simplifyDebts });
  }
}

type ExpenseInput = Pick<
  Expense,
  "description" | "amountCents" | "date" | "paidBy"
>;

export async function addExpense(
  groupId: string,
  actorId: string,
  input: ExpenseInput,
) {
  await connection();
  groupOrThrow(groupId);
  db().expenses.push({
    id: newId("e"),
    groupId,
    ...input,
    createdBy: actorId,
    createdAt: now(),
  });
  log(groupId, actorId, {
    type: "expense-added",
    description: input.description,
    amountCents: input.amountCents,
  });
}

// Expense and payment writes match on both the id and the group, so a member
// of one group can never touch another group's records by guessing an id.

export async function editExpense(
  groupId: string,
  expenseId: string,
  actorId: string,
  input: ExpenseInput,
) {
  await connection();
  const e = db().expenses.find(
    (x) => x.id === expenseId && x.groupId === groupId,
  );
  if (!e) throw new Error("Expense not found");
  Object.assign(e, input);
  log(e.groupId, actorId, {
    type: "expense-edited",
    description: e.description,
    amountCents: e.amountCents,
  });
}

export async function deleteExpense(
  groupId: string,
  expenseId: string,
  actorId: string,
) {
  await connection();
  const d = db();
  const e = d.expenses.find((x) => x.id === expenseId && x.groupId === groupId);
  if (!e) throw new Error("Expense not found");
  d.expenses = d.expenses.filter((x) => x !== e);
  log(e.groupId, actorId, {
    type: "expense-deleted",
    description: e.description,
    amountCents: e.amountCents,
  });
}

export async function recordPayment(
  groupId: string,
  actorId: string,
  input: Pick<Payment, "paidBy" | "paidTo" | "amountCents">,
) {
  await connection();
  groupOrThrow(groupId);
  db().payments.push({
    id: newId("p"),
    groupId,
    ...input,
    recordedBy: actorId,
    createdAt: now(),
  });
  log(groupId, actorId, { type: "payment-recorded", ...input });
}

export async function editPayment(
  groupId: string,
  paymentId: string,
  actorId: string,
  input: Pick<Payment, "paidBy" | "paidTo" | "amountCents">,
) {
  await connection();
  const p = db().payments.find(
    (x) => x.id === paymentId && x.groupId === groupId,
  );
  if (!p) throw new Error("Payment not found");
  Object.assign(p, input);
  log(groupId, actorId, { type: "payment-edited", ...input });
}

export async function deletePayment(
  groupId: string,
  paymentId: string,
  actorId: string,
) {
  await connection();
  const d = db();
  const p = d.payments.find((x) => x.id === paymentId && x.groupId === groupId);
  if (!p) throw new Error("Payment not found");
  d.payments = d.payments.filter((x) => x !== p);
  log(p.groupId, actorId, {
    type: "payment-deleted",
    paidBy: p.paidBy,
    paidTo: p.paidTo,
    amountCents: p.amountCents,
  });
}

/**
 * Archives or unarchives a group. Callers must check first that every balance
 * is settled before archiving.
 */
export async function setArchived(
  groupId: string,
  actorId: string,
  archived: boolean,
) {
  await connection();
  const g = groupOrThrow(groupId);
  if (Boolean(g.archivedAt) === archived) return;
  g.archivedAt = archived ? now() : null;
  log(groupId, actorId, {
    type: archived ? "group-archived" : "group-unarchived",
  });
}

/**
 * Deletes a group with nothing left in it. Callers must check first that the
 * group has no expenses and no payments; this refuses otherwise.
 */
export async function deleteGroup(groupId: string, actorId: string) {
  await connection();
  const d = db();
  const group = groupOrThrow(groupId);
  if (
    d.expenses.some((e) => e.groupId === groupId) ||
    d.payments.some((p) => p.groupId === groupId)
  ) {
    throw new Error("Group still has expenses or payments");
  }
  // The group goes away; its activity stays, readable by its last members.
  d.deletedGroups.push({
    id: group.id,
    name: group.name,
    memberIds: group.members.map((m) => m.userId),
    deletedAt: now(),
  });
  d.groups = d.groups.filter((g) => g.id !== groupId);
  log(groupId, actorId, { type: "group-deleted" });
}

/** Who the person already reminded today in the group. */
export function remindedToday(
  groupId: string,
  fromId: string,
  today: string,
): Promise<string[]> {
  return read((d) =>
    d.reminders
      .filter(
        (r) => r.groupId === groupId && r.fromId === fromId && r.date === today,
      )
      .map((r) => r.toId),
  );
}

export async function recordReminder(reminder: DebtReminder) {
  await connection();
  db().reminders.push(reminder);
}

function befriendNow(a: string, b: string) {
  const d = db();
  if (a === b || d.friendships.some((f) => sameFriendship(f, a, b))) return;
  d.friendships.push({ userIds: friendPair(a, b), createdAt: now() });
}

/** Makes two people friends of each other. Doing it twice changes nothing. */
export async function befriend(a: string, b: string) {
  await connection();
  befriendNow(a, b);
}

/** A new friend link for the person; the old one stops working. */
export async function regenerateFriendCode(userId: string): Promise<string> {
  await connection();
  const u = db().users.find((x) => x.id === userId);
  if (!u) throw new Error("User not found");
  // 128 bits of randomness, so friend links cannot be guessed.
  u.friendCode = randomBytes(16).toString("base64url");
  return u.friendCode;
}

export async function updateProfile(
  userId: string,
  input: Partial<Pick<User, "name" | "pixKey" | "avatar">>,
) {
  await connection();
  const u = db().users.find((x) => x.id === userId);
  if (!u) throw new Error("User not found");
  Object.assign(u, input);
}
