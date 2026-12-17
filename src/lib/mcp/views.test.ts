import { describe, expect, it } from "vitest";
import type { Expense, Group, Payment, User } from "@/lib/domain/types";
import { groupDetail, groupSummary } from "@/lib/mcp/views";

const user = (id: string, name: string, pixKey: string): User => ({
  id,
  name,
  email: `${id}@exemplo.com`,
  pixKey,
  avatar: null,
  friendCode: `code-${id}`,
});

const users = {
  ana: user("ana", "Ana", "pix-ana"),
  bia: user("bia", "Bia", "pix-bia"),
  caio: user("caio", "Caio", "pix-caio"),
};

const group: Group = {
  id: "g-1",
  name: "Praia",
  createdBy: "ana",
  createdAt: "2026-12-01T12:00:00.000Z",
  avatar: "trip",
  simplifyDebts: true,
  archivedAt: null,
  members: [
    { userId: "ana", role: "participant", shares: 1, joinedAt: "" },
    { userId: "bia", role: "participant", shares: 1, joinedAt: "" },
    { userId: "caio", role: "viewer", shares: 1, joinedAt: "" },
  ],
};

const expenses: Expense[] = [
  {
    id: "e-1",
    groupId: "g-1",
    description: "Aluguel",
    amountCents: 10000,
    date: "2026-12-02",
    paidBy: "ana",
    createdBy: "ana",
    createdAt: "2026-12-02T12:00:00.000Z",
  },
];

const payments: Payment[] = [
  {
    id: "p-1",
    groupId: "g-1",
    paidBy: "bia",
    paidTo: "ana",
    amountCents: 2000,
    recordedBy: "bia",
    createdAt: "2026-12-03T12:00:00.000Z",
  },
];

const data = { group, expenses, payments, users };

describe("MCP views", () => {
  it("summarizes the group from the person's side", () => {
    expect(groupSummary(data, "ana")).toMatchObject({
      id: "g-1",
      name: "Praia",
      avatar: "✈️",
      members: 3,
      expenses: 1,
      totalCents: 10000,
      total: "R$ 100,00",
      myBalanceCents: 3000,
      myBalance: "você recebe R$ 30,00",
    });
    expect(groupSummary(data, "bia").myBalance).toBe("você deve R$ 30,00");
    expect(groupSummary(data, "caio").myBalance).toBe(
      "você só acompanha este grupo",
    );
  });

  it("details members with Pix keys, balances and who pays whom", () => {
    const detail = groupDetail(data, "bia");
    expect(detail.members).toEqual([
      expect.objectContaining({ name: "Ana", isYou: false, pixKey: "pix-ana" }),
      expect.objectContaining({ name: "Bia", isYou: true, shares: 1 }),
      expect.objectContaining({
        name: "Caio",
        role: "só acompanha",
        shares: 0,
      }),
    ]);
    expect(detail.balances.map((b) => b.balance)).toEqual([
      "Ana recebe R$ 30,00",
      "Bia deve R$ 30,00",
    ]);
    expect(detail.transfers).toEqual([
      {
        fromId: "bia",
        from: "Bia",
        toId: "ana",
        to: "Ana",
        amountCents: 3000,
        amount: "R$ 30,00",
        toPixKey: "pix-ana",
        involvesYou: true,
      },
    ]);
    expect(detail.recentPayments[0]).toMatchObject({
      date: "2026-12-03",
      from: "Bia",
      to: "Ana",
    });
  });

  it("never sends anyone's e-mail", () => {
    const text = JSON.stringify(groupDetail(data, "ana"));
    expect(text).not.toContain("@exemplo.com");
    expect(text).not.toContain('"email"');
  });
});
