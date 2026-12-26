import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  computeBalances,
  directDebts,
  simplifyDebts,
  splitByShares,
} from "./split";
import type { Expense, Group, Payment } from "./types";

function makeGroup(shares: number[], simplify = true): Group {
  return {
    id: "g",
    name: "Grupo",
    createdBy: "u0",
    createdAt: "2026-01-01T00:00:00.000Z",
    avatar: null,
    simplifyDebts: simplify,
    archivedAt: null,
    members: shares.map((s, i) => ({
      userId: `u${i}`,
      role: s > 0 ? "participant" : "viewer",
      shares: Math.max(s, 1),
      joinedAt: "2026-01-01T00:00:00.000Z",
    })),
  };
}

function makeExpense(amountCents: number, paidBy: string, i = 0): Expense {
  return {
    id: `e${i}`,
    groupId: "g",
    description: "x",
    amountCents,
    date: "2026-01-01",
    paidBy,
    createdBy: paidBy,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function makePayment(
  paidBy: string,
  paidTo: string,
  amountCents: number,
  i = 0,
): Payment {
  return {
    id: `p${i}`,
    groupId: "g",
    paidBy,
    paidTo,
    amountCents,
    recordedBy: paidBy,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

describe("splitByShares", () => {
  it("splits 100,00 among three equal shares as 33,34 + 33,33 + 33,33", () => {
    const parts = splitByShares(10000, [
      { userId: "a", shares: 1 },
      { userId: "b", shares: 1 },
      { userId: "c", shares: 1 },
    ]);
    expect([...parts.values()]).toEqual([3334, 3333, 3333]);
  });

  it("weights by shares", () => {
    const parts = splitByShares(80000, [
      { userId: "a", shares: 2 },
      { userId: "b", shares: 1 },
      { userId: "c", shares: 5 },
    ]);
    expect(Object.fromEntries(parts)).toEqual({ a: 20000, b: 10000, c: 50000 });
  });

  it("returns no parts when nobody participates", () => {
    expect(splitByShares(1000, []).size).toBe(0);
  });

  it("never loses or creates a cent, and stays within one cent of the exact share", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100_000_000 }),
        fc.array(fc.integer({ min: 1, max: 99 }), {
          minLength: 1,
          maxLength: 30,
        }),
        (amount, shares) => {
          const participants = shares.map((s, i) => ({
            userId: `u${i}`,
            shares: s,
          }));
          const parts = splitByShares(amount, participants);
          const total = shares.reduce((a, b) => a + b, 0);
          expect([...parts.values()].reduce((a, b) => a + b, 0)).toBe(amount);
          participants.forEach((p) => {
            const exact = (amount * p.shares) / total;
            expect(Math.abs((parts.get(p.userId) ?? 0) - exact)).toBeLessThan(
              1,
            );
          });
        },
      ),
    );
  });
});

const scenario = fc.record({
  shares: fc.array(fc.integer({ min: 0, max: 5 }), {
    minLength: 2,
    maxLength: 8,
  }),
  expenses: fc.array(
    fc.record({
      amount: fc.integer({ min: 1, max: 5_000_000 }),
      payer: fc.nat(),
    }),
    {
      maxLength: 20,
    },
  ),
  payments: fc.array(
    fc.record({
      amount: fc.integer({ min: 1, max: 1_000_000 }),
      from: fc.nat(),
      to: fc.nat(),
    }),
    { maxLength: 6 },
  ),
});

type Scenario = {
  shares: number[];
  expenses: { amount: number; payer: number }[];
  payments: { amount: number; from: number; to: number }[];
};

function build(s: Scenario) {
  // At least one participant; any member pays or receives, viewers included.
  const shares = s.shares.some((x) => x > 0)
    ? s.shares
    : [1, ...s.shares.slice(1)];
  const group = makeGroup(shares);
  const members = group.members.map((m) => m.userId);
  const pick = (n: number) => members[n % members.length];
  const expenses = s.expenses.map((e, i) =>
    makeExpense(e.amount, pick(e.payer), i),
  );
  const payments = s.payments
    .map((p, i) => makePayment(pick(p.from), pick(p.to), p.amount, i))
    .filter((p) => p.paidBy !== p.paidTo);
  return { group, expenses, payments };
}

describe("computeBalances", () => {
  it("balances always add up to zero", () => {
    fc.assert(
      fc.property(scenario, (s) => {
        const { group, expenses, payments } = build(s);
        const summary = computeBalances(group, expenses, payments);
        expect(summary.rows.reduce((sum, r) => sum + r.balanceCents, 0)).toBe(
          0,
        );
        expect(summary.rows.reduce((sum, r) => sum + r.shareCents, 0)).toBe(
          summary.totalCents,
        );
      }),
    );
  });

  it("viewers have no share", () => {
    const group = makeGroup([1, 0, 1]);
    const summary = computeBalances(group, [makeExpense(1000, "u0")], []);
    expect(summary.rows.map((r) => r.userId)).toEqual(["u0", "u2"]);
    expect(summary.totalShares).toBe(2);
  });

  it("a viewer who paid is owed the whole amount", () => {
    const group = makeGroup([1, 0, 1]);
    const { rows } = computeBalances(group, [makeExpense(1000, "u1")], []);
    expect(rows.map((r) => [r.userId, r.balanceCents])).toEqual([
      ["u0", -500],
      ["u1", 1000],
      ["u2", -500],
    ]);
  });

  it("changing the split applies to expenses already added", () => {
    const expenses = [makeExpense(9000, "u0")];
    const before = computeBalances(makeGroup([1, 1, 1]), expenses, []);
    const after = computeBalances(makeGroup([1, 1, 4]), expenses, []);
    expect(before.rows.find((r) => r.userId === "u2")?.shareCents).toBe(3000);
    expect(after.rows.find((r) => r.userId === "u2")?.shareCents).toBe(6000);
  });
});

describe("simplifyDebts", () => {
  it("settles everyone with at most n − 1 transfers", () => {
    fc.assert(
      fc.property(scenario, (s) => {
        const { group, expenses, payments } = build(s);
        const { rows } = computeBalances(group, expenses, payments);
        const transfers = simplifyDebts(rows);
        const net = new Map(rows.map((r) => [r.userId, r.balanceCents]));
        for (const t of transfers) {
          expect(t.amountCents).toBeGreaterThan(0);
          net.set(t.from, (net.get(t.from) ?? 0) + t.amountCents);
          net.set(t.to, (net.get(t.to) ?? 0) - t.amountCents);
        }
        expect([...net.values()].every((v) => v === 0)).toBe(true);
        const withBalance = rows.filter((r) => r.balanceCents !== 0).length;
        expect(transfers.length).toBeLessThanOrEqual(
          Math.max(withBalance - 1, 0),
        );
      }),
    );
  });
});

describe("directDebts", () => {
  it("nets out to the same balances as computeBalances", () => {
    fc.assert(
      fc.property(scenario, (s) => {
        const { group, expenses, payments } = build(s);
        const { rows } = computeBalances(group, expenses, payments);
        const net = new Map<string, number>();
        for (const t of directDebts(group, expenses, payments)) {
          net.set(t.to, (net.get(t.to) ?? 0) + t.amountCents);
          net.set(t.from, (net.get(t.from) ?? 0) - t.amountCents);
        }
        for (const r of rows)
          expect(net.get(r.userId) ?? 0).toBe(r.balanceCents);
      }),
    );
  });
});
