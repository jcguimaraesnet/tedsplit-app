import { notFound, redirect } from "next/navigation";
import { deleteExpense, editExpense } from "@/app/actions";
import { ConfirmAction } from "@/components/confirm-action";
import { ExpenseForm } from "@/components/expense-form";
import { TopBar } from "@/components/layout-parts";
import { loadGroup } from "@/lib/data/group-context";
import * as repo from "@/lib/data/repository";
import { centsToInput, formatBRL } from "@/lib/domain/money";

export const metadata = { title: "Editar despesa" };

export default async function EditExpense({
  params,
}: PageProps<"/groups/[id]/expenses/[expenseId]">) {
  const { id, expenseId } = await params;
  const { group, peopleWithShares } = await loadGroup(id);
  if (group.archivedAt) redirect(`/groups/${group.id}`);
  const expense = await repo.findExpense(expenseId);
  if (!expense || expense.groupId !== group.id) notFound();
  const returnTo = `/groups/${group.id}`;

  return (
    <>
      <TopBar title="Editar despesa" backHref={returnTo} />
      <ExpenseForm
        action={editExpense.bind(null, group.id, expense.id)}
        people={peopleWithShares(expense.paidBy)}
        initial={{
          description: expense.description,
          amount: centsToInput(expense.amountCents),
          date: expense.date,
          paidBy: expense.paidBy,
        }}
        submitLabel="Salvar alterações"
        successNotice="Alterações salvas"
        returnTo={returnTo}
        footer={
          <div className="mt-2 border-t border-rule pt-6">
            <ConfirmAction
              label="Excluir despesa"
              title="Excluir esta despesa?"
              description={`“${expense.description}”, de ${formatBRL(expense.amountCents)}, sai dos saldos de todo mundo. O feed registra quem excluiu.`}
              confirmLabel="Excluir despesa"
              successNotice="Despesa excluída"
              action={deleteExpense.bind(null, group.id, expense.id)}
              redirectTo={returnTo}
            />
          </div>
        }
      />
    </>
  );
}
