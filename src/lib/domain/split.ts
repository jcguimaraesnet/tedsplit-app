import type { Expense, Group, Payment } from "./types";

// Split math, as described in docs/funcionalidades.md:
// - the group's configuration (shares of each participant) is the source of truth;
// - it applies to every expense, including the ones already added;
// - everything is in integer cents, and no cent is ever lost or created.

export type Participant = { userId: string; shares: number };

export type Transfer = {
  from: string;
  to: string;
  amountCents: number;
};

export type BalanceRow = {
  userId: string;
  /** 0 for viewers. */
  shares: number;
  /** What falls to this person: the sum of their share of each expense. */
  shareCents: number;
  /** What this person paid in expenses. */
  paidCents: number;
  /** Payments this person made to other participants. */
  sentCents: number;
  /** Payments this person received from other participants. */
  receivedCents: number;
  /** Positive: is owed money. Negative: owes money. */
  balanceCents: number;
};

export type BalanceSummary = {
  totalCents: number;
  totalShares: number;
  rows: BalanceRow[];
};

export function groupParticipants(group: Group): Participant[] {
  return group.members
    .filter((m) => m.role === "participant")
    .map((m) => ({ userId: m.userId, shares: m.shares }));
}

export function sumShares(participants: Participant[]): number {
  return participants.reduce((sum, p) => sum + p.shares, 0);
}

/**
 * Splits an amount by shares. Each participant gets the integer part of
 * amount × shares ÷ total shares; the leftover cents go, one by one, to whoever
 * had the largest discarded fraction (ties: group order).
 * The parts always add up to the amount.
 */
export function splitByShares(
  amountCents: number,
  participants: Participant[],
): Map<string, number> {
  const total = sumShares(participants);
  if (total <= 0) return new Map();

  const parts = participants.map((p, order) => {
    const numerator = amountCents * p.shares;
    return {
      userId: p.userId,
      base: Math.floor(numerator / total),
      fraction: numerator % total,
      order,
    };
  });

  let leftover = amountCents - parts.reduce((sum, p) => sum + p.base, 0);
  const extra = new Set<string>();
  for (const p of [...parts].sort(
    (a, b) => b.fraction - a.fraction || a.order - b.order,
  )) {
    if (leftover <= 0) break;
    extra.add(p.userId);
    leftover--;
  }

  // Returned in group order.
  return new Map(
    parts.map((p) => [p.userId, p.base + (extra.has(p.userId) ? 1 : 0)]),
  );
}

export function computeBalances(
  group: Group,
  expenses: Expense[],
  payments: Payment[],
): BalanceSummary {
  const participants = groupParticipants(group);
  const sharesById = new Map(participants.map((p) => [p.userId, p.shares]));

  const rows = new Map<string, BalanceRow>();
  const row = (userId: string): BalanceRow => {
    let r = rows.get(userId);
    if (!r) {
      r = {
        userId,
        shares: sharesById.get(userId) ?? 0,
        shareCents: 0,
        paidCents: 0,
        sentCents: 0,
        receivedCents: 0,
        balanceCents: 0,
      };
      rows.set(userId, r);
    }
    return r;
  };

  for (const p of participants) row(p.userId);

  let totalCents = 0;
  for (const e of expenses) {
    totalCents += e.amountCents;
    row(e.paidBy).paidCents += e.amountCents;
    for (const [userId, part] of splitByShares(e.amountCents, participants)) {
      row(userId).shareCents += part;
    }
  }

  for (const p of payments) {
    row(p.paidBy).sentCents += p.amountCents;
    row(p.paidTo).receivedCents += p.amountCents;
  }

  for (const r of rows.values()) {
    r.balanceCents = r.paidCents - r.shareCents + r.sentCents - r.receivedCents;
  }

  // Group order; anyone who is no longer a member (should not happen) goes last.
  const order = new Map(group.members.map((m, i) => [m.userId, i]));
  const sorted = [...rows.values()]
    .filter(
      (r) => r.shares > 0 || r.paidCents || r.sentCents || r.receivedCents,
    )
    .sort(
      (a, b) => (order.get(a.userId) ?? 1e9) - (order.get(b.userId) ?? 1e9),
    );

  return { totalCents, totalShares: sumShares(participants), rows: sorted };
}

/**
 * Simplifies debts: at each step, whoever owes the most pays whoever is owed
 * the most, until everyone is at zero. Produces at most (people with a balance − 1) transfers.
 */
export function simplifyDebts(rows: BalanceRow[]): Transfer[] {
  const order = new Map(rows.map((r, i) => [r.userId, i]));
  const debtors = rows
    .filter((r) => r.balanceCents < 0)
    .map((r) => ({ id: r.userId, amount: -r.balanceCents }));
  const creditors = rows
    .filter((r) => r.balanceCents > 0)
    .map((r) => ({ id: r.userId, amount: r.balanceCents }));

  const largestFirst = (
    a: { id: string; amount: number },
    b: { id: string; amount: number },
  ) => b.amount - a.amount || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);

  const transfers: Transfer[] = [];
  while (debtors.length && creditors.length) {
    debtors.sort(largestFirst);
    creditors.sort(largestFirst);
    const d = debtors[0];
    const c = creditors[0];
    const amount = Math.min(d.amount, c.amount);
    transfers.push({ from: d.id, to: c.id, amountCents: amount });
    d.amount -= amount;
    c.amount -= amount;
    if (d.amount === 0) debtors.shift();
    if (c.amount === 0) creditors.shift();
  }
  return transfers;
}

/**
 * Without simplification: each participant owes each person who paid an
 * expense their share of it. Between two people the amounts offset each other;
 * across third parties they do not. Recorded payments reduce the debt between the two.
 */
export function directDebts(
  group: Group,
  expenses: Expense[],
  payments: Payment[],
): Transfer[] {
  const participants = groupParticipants(group);
  const owes = new Map<string, number>(); // "a|b": how much a owes b
  const add = (a: string, b: string, amount: number) => {
    const key = `${a}|${b}`;
    owes.set(key, (owes.get(key) ?? 0) + amount);
  };

  for (const e of expenses) {
    for (const [userId, part] of splitByShares(e.amountCents, participants)) {
      if (userId !== e.paidBy && part > 0) add(userId, e.paidBy, part);
    }
  }
  for (const p of payments) add(p.paidBy, p.paidTo, -p.amountCents);

  const order = new Map(group.members.map((m, i) => [m.userId, i]));
  const rank = (id: string) => order.get(id) ?? 1e9;
  const people = [
    ...new Set([...owes.keys()].flatMap((k) => k.split("|"))),
  ].sort((a, b) => rank(a) - rank(b));

  const transfers: Transfer[] = [];
  for (let i = 0; i < people.length; i++) {
    for (let j = i + 1; j < people.length; j++) {
      const a = people[i];
      const b = people[j];
      const net = (owes.get(`${a}|${b}`) ?? 0) - (owes.get(`${b}|${a}`) ?? 0);
      if (net > 0) transfers.push({ from: a, to: b, amountCents: net });
      if (net < 0) transfers.push({ from: b, to: a, amountCents: -net });
    }
  }
  return transfers.sort(
    (x, y) => rank(x.from) - rank(y.from) || rank(x.to) - rank(y.to),
  );
}

export function groupTransfers(
  group: Group,
  expenses: Expense[],
  payments: Payment[],
  summary: BalanceSummary = computeBalances(group, expenses, payments),
): Transfer[] {
  return group.simplifyDebts
    ? simplifyDebts(summary.rows)
    : directDebts(group, expenses, payments);
}
