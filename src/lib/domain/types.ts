// Domain model, as described in docs/funcionalidades.md.
// Amounts are integer cents, BRL only.

export type User = {
  id: string;
  name: string;
  email: string;
  pixKey: string;
  /** One of the ids in src/lib/avatars.ts, or null to show the initials. */
  avatar: string | null;
  /**
   * Token of the person's own friend link (/friend/<code>). It can be used many
   * times; generating a new one makes the old link stop working.
   */
  friendCode: string;
};

/**
 * Friendship is mutual and has no other state: friends can add each other to
 * groups. Two people also become friends when they end up in the same group.
 */
export type Friendship = {
  /** The two people, in alphabetical order of id. */
  userIds: [string, string];
  createdAt: string;
};

/**
 * Only about the split: a participant has shares of the expenses, a viewer has
 * none. It is not a permission: every member can do everything in the group.
 */
export type Role = "participant" | "viewer";

export type Member = {
  userId: string;
  role: Role;
  /** Integer, 1 or more. Only counts for participants. */
  shares: number;
  joinedAt: string;
};

export type Group = {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  /** One of the group avatar ids in src/lib/avatars.ts. */
  avatar: string | null;
  simplifyDebts: boolean;
  /** Set when the group is archived: it leaves the home list and becomes read-only. */
  archivedAt: string | null;
  /** In join order: the order sets each member's color. */
  members: Member[];
};

export type Expense = {
  id: string;
  groupId: string;
  description: string;
  amountCents: number;
  /** Expense date, YYYY-MM-DD. */
  date: string;
  /** Any member, with or without shares. */
  paidBy: string;
  createdBy: string;
  createdAt: string;
};

export type Payment = {
  id: string;
  groupId: string;
  paidBy: string;
  paidTo: string;
  amountCents: number;
  recordedBy: string;
  createdAt: string;
};

export type ActivityEvent =
  | { type: "group-created" }
  /** The group got a new name, on its edit screen. */
  | { type: "group-renamed"; from: string; to: string }
  /** The actor added a friend to the group; they start as a viewer. */
  | { type: "member-added"; userId: string }
  | { type: "split-changed" }
  | { type: "simplify-changed"; enabled: boolean }
  | { type: "group-archived" }
  | { type: "group-deleted" }
  | { type: "group-unarchived" }
  | { type: "expense-added"; description: string; amountCents: number }
  | { type: "expense-edited"; description: string; amountCents: number }
  | { type: "expense-deleted"; description: string; amountCents: number }
  | {
      type: "payment-recorded";
      paidBy: string;
      paidTo: string;
      amountCents: number;
    }
  | {
      type: "payment-edited";
      paidBy: string;
      paidTo: string;
      amountCents: number;
    }
  | {
      type: "payment-deleted";
      paidBy: string;
      paidTo: string;
      amountCents: number;
    };

export type ActivityEntry = {
  id: string;
  groupId: string;
  actorId: string;
  at: string;
  event: ActivityEvent;
};

/** A debt reminder sent from one person to another, in a group. */
export type DebtReminder = {
  groupId: string;
  fromId: string;
  toId: string;
  /** Day it was sent, YYYY-MM-DD in Brasília: one per day per person. */
  date: string;
};

/**
 * What is left of a deleted group: enough to keep its activity readable, by the
 * people who were members when it was deleted.
 */
export type DeletedGroup = {
  id: string;
  name: string;
  memberIds: string[];
  deletedAt: string;
};
