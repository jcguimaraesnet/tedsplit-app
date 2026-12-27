import { z } from "zod";
import * as repo from "@/lib/data/repository";
import { formatBRL, parseBRL } from "@/lib/domain/money";
import type { Group } from "@/lib/domain/types";
import { firstName } from "@/lib/format";
import { notifyUser } from "@/lib/notify";

// The rules for adding an expense and recording a payment, shared by the
// screens (src/app/actions.ts) and by the MCP (src/lib/mcp/server.ts), so an
// agent can do only what a person can do in the app.
// Validation messages are user-facing, so they are in pt-BR.

function isMember(group: Group, userId: string) {
  return group.members.some((m) => m.userId === userId);
}

/** An amount typed the Brazilian way ("120,50"), in cents. */
export const amountText = z.string().transform((text, ctx) => {
  const cents = parseBRL(text);
  if (cents === null || cents <= 0) {
    ctx.addIssue({
      code: "custom",
      message: "Digite um valor maior que zero, como 120,50.",
    });
    return z.NEVER;
  }
  return cents;
});

/** An amount already in cents, as agents send it. Fits the database's integer. */
export const amountCents = z
  .number("Mande o valor em centavos, como 12050 para R$ 120,50.")
  .int("Mande o valor em centavos inteiros, como 12050 para R$ 120,50.")
  .min(1, "O valor precisa ser maior que zero.")
  .max(2_147_483_647, "Valor alto demais.");

/**
 * Any member, with or without shares. The screens offer only who has shares,
 * but an expense, a payment or a debt may already involve someone without any.
 */
function memberField(
  group: Group,
  emptyMessage: string,
  notMemberMessage: string,
) {
  return z
    .string(emptyMessage)
    .min(1, emptyMessage)
    .refine((id) => isMember(group, id), notMemberMessage);
}

export function expenseSchema<A extends z.ZodType<number>>(
  group: Group,
  amount: A,
) {
  return z.object({
    description: z
      .string()
      .trim()
      .min(2, "Descreva a despesa, como “Mercado da ceia”.")
      .max(80, "Use até 80 caracteres."),
    amount,
    date: z.iso.date("Escolha a data da despesa."),
    paidBy: memberField(
      group,
      "Escolha quem pagou.",
      "Quem pagou precisa ser do grupo.",
    ),
  });
}

export function paymentSchema<A extends z.ZodType<number>>(
  group: Group,
  amount: A,
) {
  return z
    .object({
      paidBy: memberField(
        group,
        "Escolha quem pagou.",
        "Quem pagou precisa ser do grupo.",
      ),
      paidTo: memberField(
        group,
        "Escolha quem recebeu.",
        "Quem recebeu precisa ser do grupo.",
      ),
      amount,
    })
    .refine((d) => d.paidBy !== d.paidTo, {
      path: ["paidTo"],
      message: "Quem paga e quem recebe precisam ser pessoas diferentes.",
    });
}

/**
 * Tells who received a payment, on their phone. Nobody is told about a
 * payment they recorded themselves. Returns whether a notice went out.
 */
export async function notifyPaymentRecorded(
  group: Group,
  actorId: string,
  payment: { paidBy: string; paidTo: string; amountCents: number },
): Promise<boolean> {
  const { paidBy, paidTo, amountCents: amount } = payment;
  if (paidTo === actorId) return false;
  const users = await repo.usersById([actorId, paidBy]);
  const name = (id: string) => firstName(users[id]?.name ?? "");
  notifyUser(paidTo, {
    title: "Pagamento registrado",
    body:
      paidBy === actorId
        ? `${name(actorId)} registrou que te pagou ${formatBRL(amount)} em “${group.name}”.`
        : `${name(actorId)} registrou que ${name(paidBy)} te pagou ${formatBRL(amount)} em “${group.name}”.`,
    url: `/groups/${group.id}/payments`,
  });
  return true;
}
