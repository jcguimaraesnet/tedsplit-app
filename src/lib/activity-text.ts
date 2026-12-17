import { formatBRL } from "@/lib/domain/money";
import type { ActivityEntry } from "@/lib/domain/types";
import { firstName } from "@/lib/format";

/** One sentence per event, in pt-BR. */
export function describeActivity(
  entry: ActivityEntry,
  nameOf: (id: string) => string,
): string {
  const actor = firstName(nameOf(entry.actorId));
  const e = entry.event;
  switch (e.type) {
    case "group-created":
      return `${actor} criou o grupo.`;
    case "group-renamed":
      return `${actor} renomeou o grupo de “${e.from}” para “${e.to}”.`;
    case "member-added":
      return `${actor} adicionou ${firstName(nameOf(e.userId))} ao grupo.`;
    case "group-deleted":
      return `${actor} excluiu o grupo.`;
    case "group-archived":
      return `${actor} arquivou o grupo.`;
    case "group-unarchived":
      return `${actor} desarquivou o grupo.`;
    case "split-changed":
      return `${actor} alterou o rateio. Os saldos foram recalculados.`;
    case "simplify-changed":
      return e.enabled
        ? `${actor} ligou a simplificação de dívidas.`
        : `${actor} desligou a simplificação de dívidas.`;
    case "expense-added":
      return `${actor} lançou “${e.description}”, de ${formatBRL(e.amountCents)}.`;
    case "expense-edited":
      return `${actor} editou “${e.description}”, agora de ${formatBRL(e.amountCents)}.`;
    case "expense-deleted":
      return `${actor} excluiu “${e.description}”, de ${formatBRL(e.amountCents)}.`;
    case "payment-recorded":
      return entry.actorId === e.paidBy
        ? `${actor} registrou que pagou ${formatBRL(e.amountCents)} para ${firstName(nameOf(e.paidTo))}.`
        : `${actor} registrou que ${firstName(nameOf(e.paidBy))} pagou ${formatBRL(e.amountCents)} para ${firstName(nameOf(e.paidTo))}.`;
    case "payment-edited":
      return `${actor} editou o pagamento de ${firstName(nameOf(e.paidBy))} para ${firstName(nameOf(e.paidTo))}, agora de ${formatBRL(e.amountCents)}.`;
    case "payment-deleted":
      return `${actor} excluiu o pagamento de ${formatBRL(e.amountCents)} de ${firstName(nameOf(e.paidBy))} para ${firstName(nameOf(e.paidTo))}.`;
  }
}
