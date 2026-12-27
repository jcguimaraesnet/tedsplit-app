import { redirect } from "next/navigation";
import { addExpense } from "@/app/actions";
import { ExpenseForm } from "@/components/expense-form";
import { TopBar } from "@/components/layout-parts";
import { loadGroup } from "@/lib/data/group-context";
import { todayInBrasilia } from "@/lib/format";

export const metadata = { title: "Lançar despesa" };

export default async function NewExpense({
  params,
}: PageProps<"/groups/[id]/expenses/new">) {
  const { id } = await params;
  const { group, me, iParticipate, peopleWithShares } = await loadGroup(id);
  if (group.archivedAt) redirect(`/groups/${group.id}`);
  const returnTo = `/groups/${group.id}`;

  return (
    <>
      <TopBar title="Lançar despesa" backHref={returnTo} />
      <ExpenseForm
        action={addExpense.bind(null, group.id)}
        people={peopleWithShares()}
        initial={{
          date: todayInBrasilia(),
          // Whoever has no shares is not on the list, so they pick who paid.
          paidBy: iParticipate ? me.id : undefined,
        }}
        submitLabel="Lançar despesa"
        successNotice="Despesa lançada"
        returnTo={returnTo}
      />
    </>
  );
}
