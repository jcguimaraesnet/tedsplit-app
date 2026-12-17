import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as repo from "@/lib/data/repository";
import type { Group } from "@/lib/domain/types";
import { todayInBrasilia } from "@/lib/format";
import {
  amountCents,
  expenseSchema,
  notifyPaymentRecorded,
  paymentSchema,
} from "@/lib/ledger";
import { formatBRL, groupDetail, groupSummary } from "@/lib/mcp/views";

// The Ted Split MCP server, as described in docs/funcionalidades.md
// ("Acesso para agentes"): only the active (not archived) groups the token's
// owner belongs to. It reads them, adds expenses and records payments, with
// the same rules as the app (src/lib/ledger.ts); it never edits or deletes.
// A new server per request (stateless). The tool descriptions are the
// agent's documentation, so they spell out every parameter and the steps.

const INSTRUCTIONS = `Ted Split splits the expenses of groups of family and friends, in Brazilian reais (BRL).
Everything here acts on behalf of the token's owner ("the person"), only in their active (not archived) groups:
- list_groups and get_group read;
- add_expense and record_payment write, with the same rules as the app.
Money is always in integer cents (R$ 120,50 = 12050). A positive balance means the person is owed money; a negative one means they owe.
People are referred to by member id (members[].id in get_group); the person themself is the member with isYou: true.
Before any write, tell the person exactly what will be recorded and call the tool only after an explicit yes. Each successful call creates a new record, so never repeat a call that succeeded.
The app can't edit or delete through this server: mistakes are fixed in the Ted Split app.
Talk to the person in Portuguese (pt-BR), writing money as R$ 1.234,56.`;

const readOnly = {
  readOnlyHint: true,
  openWorldHint: false,
} as const;

const writes = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: false,
} as const;

function json(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

function fail(error: string) {
  return { ...json({ ok: false, error }), isError: true };
}

const GROUP_NOT_FOUND =
  "Grupo não encontrado entre os grupos ativos da pessoa. Use list_groups para ver os ids.";

async function activeGroups(userId: string): Promise<Group[]> {
  const groups = await repo.groupsOfUser(userId);
  return groups.filter((g) => !g.archivedAt);
}

async function activeGroup(userId: string, groupId: string) {
  return (await activeGroups(userId)).find((g) => g.id === groupId) ?? null;
}

async function loadData(group: Group) {
  const [expenses, payments, users] = await Promise.all([
    repo.groupExpenses(group.id),
    repo.groupPayments(group.id),
    repo.usersById(group.members.map((m) => m.userId)),
  ]);
  return { group, expenses, payments, users };
}

const groupIdParam = z
  .string()
  .describe(
    "Id of the group (groups[].id from list_groups). It must be one of the person's active groups.",
  );

const amountParam = z
  .number()
  .int()
  .describe(
    "Amount in integer cents of BRL: R$ 120,50 → 12050; R$ 80 → 8000. Must be greater than zero.",
  );

export function createTedSplitMcp(userId: string): McpServer {
  const server = new McpServer(
    { name: "ted-split", version: "1.1.0" },
    { instructions: INSTRUCTIONS },
  );

  const nameIn = async (group: Group) => {
    const users = await repo.usersById(group.members.map((m) => m.userId));
    return (id: string) => users[id]?.name ?? "Pessoa sem nome";
  };

  server.registerTool(
    "list_groups",
    {
      title: "Grupos ativos",
      description:
        "Lists the person's active (not archived) Ted Split groups, newest first: id, name, number of members and expenses, total spent, and the person's own balance in each (myBalanceCents: positive = is owed, negative = owes). Start here: the other tools take a group id from this list.",
      annotations: readOnly,
    },
    async () => {
      const groups = await activeGroups(userId);
      const summaries = await Promise.all(
        groups.map(async (g) => groupSummary(await loadData(g), userId)),
      );
      return json({ groups: summaries });
    },
  );

  server.registerTool(
    "get_group",
    {
      title: "Detalhes de um grupo",
      description: `Shows one active group:
- members: id, name, isYou, role ("participa" = splits expenses by shares; "só acompanha" = follows the group and never owes), shares and Pix key;
- balances: everyone's balance (positive = is owed, negative = owes);
- transfers: who pays whom to settle up (fromId, toId, amountCents, and the payee's Pix key in toPixKey);
- the latest 20 expenses and 10 payments.
Call it before add_expense or record_payment to get member ids and roles.`,
      inputSchema: { group_id: groupIdParam },
      annotations: readOnly,
    },
    async ({ group_id }) => {
      const group = await activeGroup(userId, group_id);
      if (!group) return fail(GROUP_NOT_FOUND);
      return json(groupDetail(await loadData(group), userId));
    },
  );

  server.registerTool(
    "add_expense",
    {
      title: "Lançar despesa",
      description: `Adds an expense to one of the person's active groups, exactly like "Lançar despesa" in the app.
How it is split: the amount is always divided among the group's participants by their shares, as set up in the group. It can't be split differently for one expense, and people who "só acompanha" never owe anything. Whoever paid gets credit for the whole amount.
Steps:
1. list_groups to find the group;
2. get_group for the member ids and roles;
3. tell the person the group, description, amount in reais, who paid and the date, and wait for an explicit yes;
4. call this tool once. Each successful call creates a new expense: never repeat one that succeeded.
The expense shows in the group's feed as added by the person, and it changes everyone's balance. This server can't edit or delete it: mistakes are fixed in the app.
Returns the expense as recorded and the person's new balance in the group.`,
      inputSchema: {
        group_id: groupIdParam,
        description: z
          .string()
          .describe(
            "What the expense was, 2 to 80 characters, in pt-BR as the person said it, e.g. 'Mercado da ceia' or 'Gasolina da ida'.",
          ),
        amount_cents: amountParam.describe(
          "Total amount of the expense (the whole bill, not one person's part), in integer cents of BRL: R$ 120,50 → 12050; R$ 80 → 8000. Must be greater than zero.",
        ),
        paid_by: z
          .string()
          .describe(
            'Member id (members[].id from get_group) of who paid the whole amount. That member\'s role must be "participa". When the person talking to you paid, use the member with isYou: true.',
          ),
        date: z
          .string()
          .optional()
          .describe(
            "Day of the expense, YYYY-MM-DD. Leave it out for today in Brasília (America/Sao_Paulo). Past and future days are accepted, as in the app.",
          ),
      },
      annotations: writes,
    },
    async ({ group_id, description, amount_cents, paid_by, date }) => {
      const group = await activeGroup(userId, group_id);
      if (!group) return fail(GROUP_NOT_FOUND);
      const r = expenseSchema(group, amountCents).safeParse({
        description,
        amount: amount_cents,
        date: date ?? todayInBrasilia(),
        paidBy: paid_by,
      });
      if (!r.success) {
        return fail(r.error.issues.map((i) => i.message).join(" "));
      }
      const { amount, ...expense } = r.data;
      await repo.addExpense(group.id, userId, {
        ...expense,
        amountCents: amount,
      });
      const name = await nameIn(group);
      const summary = groupSummary(await loadData(group), userId);
      return json({
        ok: true,
        message: `Despesa lançada em “${group.name}”: ${expense.description}, ${formatBRL(amount)}, paga por ${name(expense.paidBy)}, em ${expense.date}.`,
        expense: {
          groupId: group.id,
          description: expense.description,
          amountCents: amount,
          date: expense.date,
          paidById: expense.paidBy,
          paidBy: name(expense.paidBy),
        },
        myBalanceCents: summary.myBalanceCents,
        myBalance: summary.myBalance,
      });
    },
  );

  server.registerTool(
    "record_payment",
    {
      title: "Registrar pagamento",
      description: `Records, in one of the person's active groups, a payment that already happened outside the app (usually a Pix) between two participants, exactly like "Registrar pagamento" in the app. It doesn't move any money: it only lowers what one owes the other.
To settle a debt, copy it from get_group's transfers: from = transfers[].fromId, to = transfers[].toId, amount_cents = transfers[].amountCents (or less, for a partial payment). transfers[].toPixKey is the Pix key to pay to.
Steps:
1. get_group for the transfers and member ids;
2. tell the person who paid whom, how much and in which group, and wait for an explicit yes;
3. call this tool once. Each successful call records a new payment: never repeat one that succeeded.
The payment shows in the group's feed as recorded by the person. This server can't edit or delete it: mistakes are fixed in the app.
Returns the payment as recorded, whether who received was notified, and the person's new balance in the group.`,
      inputSchema: {
        group_id: groupIdParam,
        from: z
          .string()
          .describe(
            'Member id (members[].id from get_group) of who paid, that is, who sent the money. That member\'s role must be "participa".',
          ),
        to: z
          .string()
          .describe(
            'Member id of who received the money. That member\'s role must be "participa", and it must be someone other than from.',
          ),
        amount_cents: amountParam.describe(
          "Amount paid, in integer cents of BRL: R$ 476,11 → 47611. Must be greater than zero. It can be less than the debt (a partial payment).",
        ),
        notify_payee: z
          .boolean()
          .optional()
          .describe(
            'Send a phone notice ("Pagamento registrado") to who received. Defaults to true, as in the app. No notice goes out when who received is the person themself.',
          ),
      },
      annotations: writes,
    },
    async ({ group_id, from, to, amount_cents, notify_payee }) => {
      const group = await activeGroup(userId, group_id);
      if (!group) return fail(GROUP_NOT_FOUND);
      const r = paymentSchema(group, amountCents).safeParse({
        paidBy: from,
        paidTo: to,
        amount: amount_cents,
      });
      if (!r.success) {
        return fail(r.error.issues.map((i) => i.message).join(" "));
      }
      const { paidBy, paidTo, amount } = r.data;
      await repo.recordPayment(group.id, userId, {
        paidBy,
        paidTo,
        amountCents: amount,
      });
      const notified =
        notify_payee === false
          ? false
          : await notifyPaymentRecorded(group, userId, {
              paidBy,
              paidTo,
              amountCents: amount,
            });
      const name = await nameIn(group);
      const summary = groupSummary(await loadData(group), userId);
      return json({
        ok: true,
        message: `Pagamento registrado em “${group.name}”: ${name(paidBy)} pagou ${formatBRL(amount)} a ${name(paidTo)}.`,
        payment: {
          groupId: group.id,
          fromId: paidBy,
          from: name(paidBy),
          toId: paidTo,
          to: name(paidTo),
          amountCents: amount,
        },
        notified,
        myBalanceCents: summary.myBalanceCents,
        myBalance: summary.myBalance,
      });
    },
  );

  return server;
}
