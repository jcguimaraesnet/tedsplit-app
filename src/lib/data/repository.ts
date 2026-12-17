import { createHash, randomBytes } from "node:crypto";
import {
  and,
  arrayContains,
  asc,
  desc,
  eq,
  inArray,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { redirect } from "next/navigation";
import { newFriendCode } from "@/lib/auth";
import { db, schema as s } from "@/lib/db";
import { friendPair } from "@/lib/domain/friends";
import type {
  ActivityEntry,
  ActivityEvent,
  DebtReminder,
  Expense,
  Group,
  Member,
  Payment,
  User,
} from "@/lib/domain/types";
import { getSession } from "@/lib/session";

// The only way into the data. Screens and actions call these functions and
// never touch the database directly.

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Executor = typeof db | Tx;

/** Short random ids with a prefix, like g-3fZk9QwL1x0A. */
function newId(prefix: string): string {
  return `${prefix}-${randomBytes(9).toString("base64url")}`;
}

const iso = (d: Date) => d.toISOString();

async function log(
  ex: Executor,
  groupId: string,
  actorId: string,
  event: ActivityEvent,
) {
  await ex
    .insert(s.activity)
    .values({ id: newId("a"), groupId, actorId, event });
}

// ---------- Mapping rows to the domain ----------

function toUser(r: typeof s.user.$inferSelect): User {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    pixKey: r.pixKey,
    avatar: r.avatar,
    friendCode: r.friendCode,
  };
}

function toGroup(
  r: typeof s.groups.$inferSelect,
  members: (typeof s.groupMembers.$inferSelect)[],
): Group {
  return {
    id: r.id,
    name: r.name,
    createdBy: r.createdBy,
    createdAt: iso(r.createdAt),
    avatar: r.avatar,
    simplifyDebts: r.simplifyDebts,
    archivedAt: r.archivedAt ? iso(r.archivedAt) : null,
    members: members
      .filter((m) => m.groupId === r.id)
      .sort((a, b) => a.position - b.position)
      .map((m) => ({
        userId: m.userId,
        role: m.role,
        shares: m.shares,
        joinedAt: iso(m.joinedAt),
      })),
  };
}

function toExpense(r: typeof s.expenses.$inferSelect): Expense {
  return { ...r, createdAt: iso(r.createdAt) };
}

function toPayment(r: typeof s.payments.$inferSelect): Payment {
  return { ...r, createdAt: iso(r.createdAt) };
}

// ---------- Session ----------

/**
 * The signed-in person. Without a session, goes to the opening screen.
 * Someone who signed up with Google and has no Pix key yet goes to /welcome,
 * unless the caller is that very step (allowIncomplete).
 */
export async function currentUser(
  options: { allowIncomplete?: boolean } = {},
): Promise<User> {
  const session = await getSession();
  if (!session) redirect("/start");
  const [row] = await db
    .select()
    .from(s.user)
    .where(eq(s.user.id, session.user.id));
  if (!row) redirect("/sign-in");
  const me = toUser(row);
  if (!me.pixKey && !options.allowIncomplete) redirect("/welcome");
  return me;
}

// ---------- Reads ----------

/** The people with these ids, by id. */
export async function usersById(
  ids: Iterable<string>,
): Promise<Record<string, User>> {
  const list = [...new Set(ids)];
  if (list.length === 0) return {};
  const rows = await db.select().from(s.user).where(inArray(s.user.id, list));
  return Object.fromEntries(rows.map((r) => [r.id, toUser(r)]));
}

async function loadGroups(
  where: SQL | undefined,
  order = desc(s.groups.createdAt),
): Promise<Group[]> {
  const rows = await db.select().from(s.groups).where(where).orderBy(order);
  if (rows.length === 0) return [];
  const members = await db
    .select()
    .from(s.groupMembers)
    .where(
      inArray(
        s.groupMembers.groupId,
        rows.map((r) => r.id),
      ),
    );
  return rows.map((r) => toGroup(r, members));
}

const groupIdsOf = (userId: string) =>
  db
    .select({ id: s.groupMembers.groupId })
    .from(s.groupMembers)
    .where(eq(s.groupMembers.userId, userId));

/** The person's groups, newest first. */
export function groupsOfUser(userId: string): Promise<Group[]> {
  return loadGroups(inArray(s.groups.id, groupIdsOf(userId)));
}

export async function findGroup(groupId: string): Promise<Group | null> {
  const [group] = await loadGroups(eq(s.groups.id, groupId));
  return group ?? null;
}

export async function groupExpenses(groupId: string): Promise<Expense[]> {
  const rows = await db
    .select()
    .from(s.expenses)
    .where(eq(s.expenses.groupId, groupId))
    .orderBy(desc(s.expenses.date), desc(s.expenses.createdAt));
  return rows.map(toExpense);
}

export async function findExpense(expenseId: string): Promise<Expense | null> {
  const [row] = await db
    .select()
    .from(s.expenses)
    .where(eq(s.expenses.id, expenseId));
  return row ? toExpense(row) : null;
}

export async function groupPayments(groupId: string): Promise<Payment[]> {
  const rows = await db
    .select()
    .from(s.payments)
    .where(eq(s.payments.groupId, groupId))
    .orderBy(desc(s.payments.createdAt));
  return rows.map(toPayment);
}

/**
 * Expenses and payments of several groups in two queries, by group id. For
 * screens that show many groups at once, like the home screen.
 */
export async function ledgersOf(
  groupIds: string[],
): Promise<Map<string, { expenses: Expense[]; payments: Payment[] }>> {
  const ledgers = new Map(
    groupIds.map((id) => [
      id,
      { expenses: [] as Expense[], payments: [] as Payment[] },
    ]),
  );
  if (groupIds.length === 0) return ledgers;
  const [expenses, payments] = await Promise.all([
    db.select().from(s.expenses).where(inArray(s.expenses.groupId, groupIds)),
    db.select().from(s.payments).where(inArray(s.payments.groupId, groupIds)),
  ]);
  for (const e of expenses) ledgers.get(e.groupId)?.expenses.push(toExpense(e));
  for (const p of payments) ledgers.get(p.groupId)?.payments.push(toPayment(p));
  return ledgers;
}

export async function findPayment(paymentId: string): Promise<Payment | null> {
  const [row] = await db
    .select()
    .from(s.payments)
    .where(eq(s.payments.id, paymentId));
  return row ? toPayment(row) : null;
}

// ---------- Friends ----------

/** The person's friends, by name. */
export async function friendsOf(userId: string): Promise<User[]> {
  const pairs = await db
    .select()
    .from(s.friendships)
    .where(
      or(eq(s.friendships.userA, userId), eq(s.friendships.userB, userId)),
    );
  const ids = pairs.map((p) => (p.userA === userId ? p.userB : p.userA));
  const users = Object.values(await usersById(ids));
  return users.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export async function areFriends(a: string, b: string): Promise<boolean> {
  const [x, y] = friendPair(a, b);
  const rows = await db
    .select({ a: s.friendships.userA })
    .from(s.friendships)
    .where(and(eq(s.friendships.userA, x), eq(s.friendships.userB, y)));
  return rows.length > 0;
}

export async function findUserByFriendCode(code: string): Promise<User | null> {
  // Exact match: friend codes are case-sensitive random tokens.
  const [row] = await db
    .select()
    .from(s.user)
    .where(eq(s.user.friendCode, code));
  return row ? toUser(row) : null;
}

async function befriendAll(ex: Executor, userIds: string[]) {
  const pairs: { userA: string; userB: string }[] = [];
  for (const a of userIds) {
    for (const b of userIds) {
      if (a < b) pairs.push({ userA: a, userB: b });
    }
  }
  if (pairs.length > 0) {
    await ex.insert(s.friendships).values(pairs).onConflictDoNothing();
  }
}

/** Makes two people friends of each other. Doing it twice changes nothing. */
export async function befriend(a: string, b: string) {
  if (a === b) return;
  await befriendAll(db, [a, b]);
}

/** A new friend link for the person; the old one stops working. */
export async function regenerateFriendCode(userId: string): Promise<string> {
  const code = newFriendCode();
  await db
    .update(s.user)
    .set({ friendCode: code })
    .where(eq(s.user.id, userId));
  return code;
}

// ---------- Feed ----------

export type FeedEntry = ActivityEntry & {
  groupName: string;
  /** The group as it is now, or null when it was deleted. */
  group: Group | null;
};

/** How much of the feed one screen shows; nothing is ever deleted. */
const FEED_LIMIT = 500;

/**
 * The user's feed across all groups: every group they belong to (archived
 * ones included) and every deleted group they belonged to when it was deleted.
 */
export async function userFeed(userId: string): Promise<FeedEntry[]> {
  const [live, deleted] = await Promise.all([
    groupsOfUser(userId),
    db
      .select()
      .from(s.deletedGroups)
      .where(arrayContains(s.deletedGroups.memberIds, [userId])),
  ]);
  const liveById = new Map(live.map((g) => [g.id, g]));
  const deletedById = new Map(deleted.map((g) => [g.id, g]));
  const ids = [...liveById.keys(), ...deletedById.keys()];
  if (ids.length === 0) return [];
  const rows = await db
    .select()
    .from(s.activity)
    .where(inArray(s.activity.groupId, ids))
    .orderBy(desc(s.activity.at))
    .limit(FEED_LIMIT);
  return rows.map((a) => {
    const group = liveById.get(a.groupId) ?? null;
    return {
      ...a,
      at: iso(a.at),
      group,
      groupName: group?.name ?? deletedById.get(a.groupId)?.name ?? "",
    };
  });
}

// ---------- Writes ----------

export async function createGroup(input: {
  name: string;
  avatar: string;
  createdBy: string;
}): Promise<Group> {
  const id = newId("g");
  await db.transaction(async (tx) => {
    await tx.insert(s.groups).values({
      id,
      name: input.name,
      avatar: input.avatar,
      createdBy: input.createdBy,
    });
    await tx.insert(s.groupMembers).values({
      groupId: id,
      userId: input.createdBy,
      role: "participant",
      shares: 1,
      position: 0,
    });
    await log(tx, id, input.createdBy, { type: "group-created" });
  });
  const group = await findGroup(id);
  if (!group) throw new Error("Group not found after creating it");
  return group;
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
  await db.transaction(async (tx) => {
    const current = await tx
      .select()
      .from(s.groupMembers)
      .where(eq(s.groupMembers.groupId, groupId))
      .orderBy(asc(s.groupMembers.position));
    let position = (current.at(-1)?.position ?? -1) + 1;
    const known = new Set(current.map((m) => m.userId));
    for (const userId of userIds) {
      if (known.has(userId)) continue;
      known.add(userId);
      await tx.insert(s.groupMembers).values({
        groupId,
        userId,
        role: "viewer",
        shares: 1,
        position: position++,
      });
      await log(tx, groupId, actorId, { type: "member-added", userId });
    }
    await befriendAll(tx, [...known]);
  });
}

export async function saveSplit(
  groupId: string,
  actorId: string,
  members: Pick<Member, "userId" | "role" | "shares">[],
  simplifyDebts: boolean,
) {
  await db.transaction(async (tx) => {
    const [group] = await tx
      .select()
      .from(s.groups)
      .where(eq(s.groups.id, groupId));
    if (!group) throw new Error("Group not found");
    const current = await tx
      .select()
      .from(s.groupMembers)
      .where(eq(s.groupMembers.groupId, groupId));
    const next = new Map(members.map((m) => [m.userId, m]));

    let splitChanged = false;
    for (const m of current) {
      const n = next.get(m.userId);
      if (!n) continue;
      const changed =
        n.role !== m.role ||
        (n.role === "participant" && n.shares !== m.shares);
      if (n.role !== m.role || n.shares !== m.shares) {
        await tx
          .update(s.groupMembers)
          .set({ role: n.role, shares: n.shares })
          .where(
            and(
              eq(s.groupMembers.groupId, groupId),
              eq(s.groupMembers.userId, m.userId),
            ),
          );
      }
      splitChanged ||= changed;
    }
    if (splitChanged)
      await log(tx, groupId, actorId, { type: "split-changed" });

    if (group.simplifyDebts !== simplifyDebts) {
      await tx
        .update(s.groups)
        .set({ simplifyDebts })
        .where(eq(s.groups.id, groupId));
      await log(tx, groupId, actorId, {
        type: "simplify-changed",
        enabled: simplifyDebts,
      });
    }
  });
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
  await db.transaction(async (tx) => {
    await tx
      .insert(s.expenses)
      .values({ id: newId("e"), groupId, ...input, createdBy: actorId });
    await log(tx, groupId, actorId, {
      type: "expense-added",
      description: input.description,
      amountCents: input.amountCents,
    });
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
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(s.expenses)
      .set(input)
      .where(and(eq(s.expenses.id, expenseId), eq(s.expenses.groupId, groupId)))
      .returning({ id: s.expenses.id });
    if (updated.length === 0) throw new Error("Expense not found");
    await log(tx, groupId, actorId, {
      type: "expense-edited",
      description: input.description,
      amountCents: input.amountCents,
    });
  });
}

export async function deleteExpense(
  groupId: string,
  expenseId: string,
  actorId: string,
) {
  await db.transaction(async (tx) => {
    const [deleted] = await tx
      .delete(s.expenses)
      .where(and(eq(s.expenses.id, expenseId), eq(s.expenses.groupId, groupId)))
      .returning();
    if (!deleted) throw new Error("Expense not found");
    await log(tx, groupId, actorId, {
      type: "expense-deleted",
      description: deleted.description,
      amountCents: deleted.amountCents,
    });
  });
}

type PaymentInput = Pick<Payment, "paidBy" | "paidTo" | "amountCents">;

export async function recordPayment(
  groupId: string,
  actorId: string,
  input: PaymentInput,
) {
  await db.transaction(async (tx) => {
    await tx
      .insert(s.payments)
      .values({ id: newId("p"), groupId, ...input, recordedBy: actorId });
    await log(tx, groupId, actorId, { type: "payment-recorded", ...input });
  });
}

export async function editPayment(
  groupId: string,
  paymentId: string,
  actorId: string,
  input: PaymentInput,
) {
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(s.payments)
      .set(input)
      .where(and(eq(s.payments.id, paymentId), eq(s.payments.groupId, groupId)))
      .returning({ id: s.payments.id });
    if (updated.length === 0) throw new Error("Payment not found");
    await log(tx, groupId, actorId, { type: "payment-edited", ...input });
  });
}

export async function deletePayment(
  groupId: string,
  paymentId: string,
  actorId: string,
) {
  await db.transaction(async (tx) => {
    const [deleted] = await tx
      .delete(s.payments)
      .where(and(eq(s.payments.id, paymentId), eq(s.payments.groupId, groupId)))
      .returning();
    if (!deleted) throw new Error("Payment not found");
    await log(tx, groupId, actorId, {
      type: "payment-deleted",
      paidBy: deleted.paidBy,
      paidTo: deleted.paidTo,
      amountCents: deleted.amountCents,
    });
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
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(s.groups)
      .set({ archivedAt: archived ? new Date() : null })
      .where(
        and(
          eq(s.groups.id, groupId),
          archived
            ? sql`${s.groups.archivedAt} is null`
            : sql`${s.groups.archivedAt} is not null`,
        ),
      )
      .returning({ id: s.groups.id });
    if (updated.length === 0) return;
    await log(tx, groupId, actorId, {
      type: archived ? "group-archived" : "group-unarchived",
    });
  });
}

/**
 * Deletes a group with nothing left in it. Callers must check first that the
 * group has no expenses and no payments; this refuses otherwise.
 */
export async function deleteGroup(groupId: string, actorId: string) {
  await db.transaction(async (tx) => {
    const [group] = await tx
      .select()
      .from(s.groups)
      .where(eq(s.groups.id, groupId));
    if (!group) throw new Error("Group not found");
    const [anyExpense] = await tx
      .select({ id: s.expenses.id })
      .from(s.expenses)
      .where(eq(s.expenses.groupId, groupId))
      .limit(1);
    const [anyPayment] = await tx
      .select({ id: s.payments.id })
      .from(s.payments)
      .where(eq(s.payments.groupId, groupId))
      .limit(1);
    if (anyExpense || anyPayment) {
      throw new Error("Group still has expenses or payments");
    }
    const members = await tx
      .select({ userId: s.groupMembers.userId })
      .from(s.groupMembers)
      .where(eq(s.groupMembers.groupId, groupId));
    // The group goes away; its activity stays, readable by its last members.
    await tx.insert(s.deletedGroups).values({
      id: group.id,
      name: group.name,
      memberIds: members.map((m) => m.userId),
    });
    await tx.delete(s.groups).where(eq(s.groups.id, groupId));
    await log(tx, groupId, actorId, { type: "group-deleted" });
  });
}

export async function updateProfile(
  userId: string,
  input: Partial<Pick<User, "name" | "pixKey" | "avatar">>,
) {
  await db.update(s.user).set(input).where(eq(s.user.id, userId));
}

// ---------- Notices ----------

/** Who the person already reminded on this day in the group. */
export async function remindedToday(
  groupId: string,
  fromId: string,
  today: string,
): Promise<string[]> {
  const rows = await db
    .select({ toId: s.debtReminders.toId })
    .from(s.debtReminders)
    .where(
      and(
        eq(s.debtReminders.groupId, groupId),
        eq(s.debtReminders.fromId, fromId),
        eq(s.debtReminders.date, today),
      ),
    );
  return rows.map((r) => r.toId);
}

/** Records a reminder. False when one was already sent that day. */
export async function recordReminder(reminder: DebtReminder): Promise<boolean> {
  const inserted = await db
    .insert(s.debtReminders)
    .values(reminder)
    .onConflictDoNothing()
    .returning({ toId: s.debtReminders.toId });
  return inserted.length > 0;
}

export type PushKeys = { endpoint: string; p256dh: string; auth: string };

/** Saves this device for the person; a device moves to whoever subscribes last. */
export async function savePushSubscription(userId: string, keys: PushKeys) {
  await db
    .insert(s.pushSubscriptions)
    .values({ id: newId("ps"), userId, ...keys })
    .onConflictDoUpdate({
      target: s.pushSubscriptions.endpoint,
      set: { userId, p256dh: keys.p256dh, auth: keys.auth },
    });
}

export async function deletePushSubscription(userId: string, endpoint: string) {
  await db
    .delete(s.pushSubscriptions)
    .where(
      and(
        eq(s.pushSubscriptions.userId, userId),
        eq(s.pushSubscriptions.endpoint, endpoint),
      ),
    );
}

/** Forgets a device the push service says no longer exists. */
export async function forgetPushEndpoint(endpoint: string) {
  await db
    .delete(s.pushSubscriptions)
    .where(eq(s.pushSubscriptions.endpoint, endpoint));
}

export async function pushSubscriptionsOf(userId: string): Promise<PushKeys[]> {
  return db
    .select({
      endpoint: s.pushSubscriptions.endpoint,
      p256dh: s.pushSubscriptions.p256dh,
      auth: s.pushSubscriptions.auth,
    })
    .from(s.pushSubscriptions)
    .where(eq(s.pushSubscriptions.userId, userId));
}

// ---------- Agent access (MCP) ----------

const hashAgentToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export type AgentTokenInfo = { createdAt: string; lastUsedAt: string | null };

/** When the person's agent token was created and last used, or null without one. */
export async function agentTokenOf(
  userId: string,
): Promise<AgentTokenInfo | null> {
  const [row] = await db
    .select()
    .from(s.agentTokens)
    .where(eq(s.agentTokens.userId, userId));
  if (!row) return null;
  return {
    createdAt: iso(row.createdAt),
    lastUsedAt: row.lastUsedAt ? iso(row.lastUsedAt) : null,
  };
}

/**
 * Creates the person's agent token, replacing the one they had, and returns
 * it. Only its hash is stored, so this is the one time it can be shown.
 */
export async function createAgentToken(userId: string): Promise<string> {
  const token = `tsk_${randomBytes(32).toString("base64url")}`;
  const tokenHash = hashAgentToken(token);
  await db
    .insert(s.agentTokens)
    .values({ userId, tokenHash })
    .onConflictDoUpdate({
      target: s.agentTokens.userId,
      set: { tokenHash, createdAt: new Date(), lastUsedAt: null },
    });
  return token;
}

export async function revokeAgentToken(userId: string) {
  await db.delete(s.agentTokens).where(eq(s.agentTokens.userId, userId));
}

/** Whose agent token this is, or null. Also records the use. */
export async function userIdByAgentToken(
  token: string,
): Promise<string | null> {
  const [row] = await db
    .update(s.agentTokens)
    .set({ lastUsedAt: new Date() })
    .where(eq(s.agentTokens.tokenHash, hashAgentToken(token)))
    .returning({ userId: s.agentTokens.userId });
  return row?.userId ?? null;
}
