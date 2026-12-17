import { redirect } from "next/navigation";
import { GroupActions } from "@/components/group-actions";
import { TopBar } from "@/components/layout-parts";
import { SplitForm } from "@/components/split-form";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { plural } from "@/lib/format";

export const metadata = { title: "Editar grupo" };

export default async function Split({
  params,
}: PageProps<"/groups/[id]/split">) {
  const { id } = await params;
  const { group, me, nameOf, colorOf, avatarOf, expenses, payments, summary } =
    await loadGroup(id);
  if (group.archivedAt) redirect(`/groups/${group.id}`);
  const openCents = summary.rows.reduce(
    (sum, r) => sum + Math.max(r.balanceCents, 0),
    0,
  );
  const canArchive = openCents === 0;
  const canDelete = expenses.length === 0 && payments.length === 0;
  const remaining = [
    expenses.length > 0 && plural(expenses.length, "despesa", "despesas"),
    payments.length > 0 && plural(payments.length, "pagamento", "pagamentos"),
  ]
    .filter(Boolean)
    .join(" e ");

  return (
    <>
      <TopBar title="Editar grupo" backHref={`/groups/${group.id}`} />
      <SplitForm
        groupId={group.id}
        people={group.members.map((m) => ({
          userId: m.userId,
          name: nameOf(m.userId),
          color: colorOf(m.userId),
          emoji: avatarOf(m.userId),
          isMe: m.userId === me.id,
        }))}
        initial={{
          simplifyDebts: group.simplifyDebts,
          members: group.members.map((m) => ({
            userId: m.userId,
            role: m.role,
            shares: m.shares,
          })),
        }}
      >
        <section
          aria-label="Ações do grupo"
          className="mt-auto border-t border-rule px-4 py-4"
        >
          <GroupActions
            groupId={group.id}
            groupName={group.name}
            archiveBlockedReason={
              canArchive
                ? null
                : `Só dá para arquivar com todos os saldos quitados. Ainda há ${formatBRL(openCents)} em aberto.`
            }
            deleteBlockedReason={
              canDelete
                ? null
                : `Só dá para excluir um grupo vazio. Ainda há ${remaining}.`
            }
          />
        </section>
      </SplitForm>
    </>
  );
}
