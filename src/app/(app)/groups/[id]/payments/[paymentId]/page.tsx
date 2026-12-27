import { notFound, redirect } from "next/navigation";
import { deletePayment, editPayment } from "@/app/actions";
import { ConfirmAction } from "@/components/confirm-action";
import { TopBar } from "@/components/layout-parts";
import { PaymentForm } from "@/components/payment-form";
import { loadGroup } from "@/lib/data/group-context";
import * as repo from "@/lib/data/repository";
import { centsToInput, formatBRL } from "@/lib/domain/money";
import { firstName } from "@/lib/format";

export const metadata = { title: "Editar pagamento" };

/** Same experience as an expense: edit the payment, or delete it. */
export default async function EditPayment({
  params,
}: PageProps<"/groups/[id]/payments/[paymentId]">) {
  const { id, paymentId } = await params;
  const { group, people, peopleWithShares, users, nameOf } =
    await loadGroup(id);
  if (group.archivedAt) redirect(`/groups/${group.id}/payments`);
  const payment = await repo.findPayment(paymentId);
  if (!payment || payment.groupId !== group.id) notFound();
  const returnTo = `/groups/${group.id}/payments`;
  const pixKeys = Object.fromEntries(
    people.map((p) => [p.userId, users[p.userId]?.pixKey ?? ""]),
  );

  return (
    <>
      <TopBar title="Editar pagamento" backHref={returnTo} />
      <PaymentForm
        action={editPayment.bind(null, group.id, payment.id)}
        payers={peopleWithShares(payment.paidBy)}
        payees={peopleWithShares(payment.paidTo)}
        pixKeys={pixKeys}
        initial={{
          paidBy: payment.paidBy,
          paidTo: payment.paidTo,
          amount: centsToInput(payment.amountCents),
        }}
        submitLabel="Salvar alterações"
        successNotice="Alterações salvas"
        returnTo={returnTo}
        footer={
          <div className="mt-2 border-t border-rule pt-6">
            <ConfirmAction
              label="Excluir pagamento"
              title="Excluir este pagamento?"
              description={`${firstName(nameOf(payment.paidBy))} volta a dever ${formatBRL(payment.amountCents)} a ${firstName(nameOf(payment.paidTo))}. O feed registra quem excluiu.`}
              confirmLabel="Excluir pagamento"
              successNotice="Pagamento excluído"
              action={deletePayment.bind(null, group.id, payment.id)}
              redirectTo={returnTo}
            />
          </div>
        }
      />
    </>
  );
}
