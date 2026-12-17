import { groupAvatarEmoji } from "@/lib/avatars";
import { formatBRL as formatWithNbsp } from "@/lib/domain/money";
import { computeBalances, groupTransfers } from "@/lib/domain/split";
import type { Expense, Group, Payment, User } from "@/lib/domain/types";

// What the MCP tools answer (src/lib/mcp/server.ts). Plain data for an agent:
// field names in English, amounts in cents and also written the Brazilian way,
// and short pt-BR phrases the agent can repeat to the person. Member ids go
// out because add_expense and record_payment take them. Pix keys go out (the
// person decided so); e-mails never do.

/** Same as the app, with a plain space after R$, friendlier to agents. */
export const formatBRL = (cents: number) =>
  formatWithNbsp(cents).replace(/\u00a0/g, " ");

export const RECENT_EXPENSES = 20;
export const RECENT_PAYMENTS = 10;

type GroupData = {
  group: Group;
  expenses: Expense[];
  payments: Payment[];
  users: Record<string, User>;
};

/** "Ana recebe R$ 10,00", "você deve R$ 10,00", "Rita está quite". */
function balanceText(cents: number, subject: string): string {
  if (cents > 0) return `${subject} recebe ${formatBRL(cents)}`;
  if (cents < 0) return `${subject} deve ${formatBRL(-cents)}`;
  return `${subject} está quite`;
}

function myBalance(data: GroupData, meId: string) {
  const me = data.group.members.find((m) => m.userId === meId);
  const summary = computeBalances(data.group, data.expenses, data.payments);
  const cents = summary.rows.find((r) => r.userId === meId)?.balanceCents ?? 0;
  const viewer = me?.role === "viewer" && cents === 0;
  return {
    totalCents: summary.totalCents,
    myBalanceCents: cents,
    myBalance: viewer
      ? "você só acompanha este grupo"
      : balanceText(cents, "você"),
  };
}

/** One line of list_groups. */
export function groupSummary(data: GroupData, meId: string) {
  const { group } = data;
  const {
    totalCents,
    myBalanceCents,
    myBalance: balance,
  } = myBalance(data, meId);
  return {
    id: group.id,
    name: group.name,
    avatar: groupAvatarEmoji(group.avatar),
    members: group.members.length,
    expenses: data.expenses.length,
    totalCents,
    total: formatBRL(totalCents),
    myBalanceCents,
    myBalance: balance,
  };
}

/** The answer of get_group. */
export function groupDetail(data: GroupData, meId: string) {
  const { group, expenses, payments, users } = data;
  const name = (id: string) => users[id]?.name ?? "Pessoa sem nome";
  const summary = computeBalances(group, expenses, payments);
  const transfers = groupTransfers(group, expenses, payments, summary);

  return {
    ...groupSummary(data, meId),
    createdAt: group.createdAt,
    simplifyDebts: group.simplifyDebts,
    totalShares: summary.totalShares,
    members: group.members.map((m) => ({
      id: m.userId,
      name: name(m.userId),
      isYou: m.userId === meId,
      role: m.role === "participant" ? "participa" : "só acompanha",
      shares: m.role === "participant" ? m.shares : 0,
      pixKey: users[m.userId]?.pixKey || null,
    })),
    balances: summary.rows.map((r) => ({
      id: r.userId,
      name: name(r.userId),
      isYou: r.userId === meId,
      balanceCents: r.balanceCents,
      balance: balanceText(r.balanceCents, name(r.userId)),
    })),
    transfers: transfers.map((t) => ({
      fromId: t.from,
      from: name(t.from),
      toId: t.to,
      to: name(t.to),
      amountCents: t.amountCents,
      amount: formatBRL(t.amountCents),
      toPixKey: users[t.to]?.pixKey || null,
      involvesYou: t.from === meId || t.to === meId,
    })),
    recentExpenses: expenses.slice(0, RECENT_EXPENSES).map((e) => ({
      date: e.date,
      description: e.description,
      amountCents: e.amountCents,
      amount: formatBRL(e.amountCents),
      paidBy: name(e.paidBy),
    })),
    recentPayments: payments.slice(0, RECENT_PAYMENTS).map((p) => ({
      date: p.createdAt.slice(0, 10),
      from: name(p.paidBy),
      to: name(p.paidTo),
      amountCents: p.amountCents,
      amount: formatBRL(p.amountCents),
    })),
    payments: payments.length,
  };
}
