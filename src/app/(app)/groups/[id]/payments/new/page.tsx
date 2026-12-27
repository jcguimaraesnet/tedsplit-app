import { redirect } from "next/navigation";
import { recordPayment } from "@/app/actions";
import { TopBar } from "@/components/layout-parts";
import { PaymentForm } from "@/components/payment-form";
import { loadGroup } from "@/lib/data/group-context";
import { centsToInput } from "@/lib/domain/money";

export const metadata = { title: "Registrar pagamento" };

/** Prefilled from a suggested transfer: ?from=&to=&amount= (cents). */
export default async function NewPayment({
  params,
  searchParams,
}: PageProps<"/groups/[id]/payments/new">) {
  const { id } = await params;
  const query = await searchParams;
  const { group, me, iParticipate, people, peopleWithShares, users } =
    await loadGroup(id);
  if (group.archivedAt) redirect(`/groups/${group.id}`);

  const isMemberId = (v: unknown): v is string =>
    typeof v === "string" && people.some((p) => p.userId === v);
  const amount = Number(query.amount);

  // Whoever has no shares is not on the lists, so they pick who paid.
  const defaultPayer = iParticipate ? me.id : undefined;
  const paidBy = isMemberId(query.from) ? query.from : defaultPayer;
  const paidTo = isMemberId(query.to) ? query.to : undefined;
  const pixKeys = Object.fromEntries(
    people.map((p) => [p.userId, users[p.userId]?.pixKey ?? ""]),
  );
  // Opened from Saldos; once saved, the new payment shows on the Pagamentos tab.
  const backHref = `/groups/${group.id}/balances`;
  const returnTo = `/groups/${group.id}/payments`;

  return (
    <>
      <TopBar title="Registrar pagamento" backHref={backHref} />
      <PaymentForm
        action={recordPayment.bind(null, group.id)}
        payers={peopleWithShares(paidBy)}
        payees={peopleWithShares(paidTo)}
        pixKeys={pixKeys}
        initial={{
          paidBy,
          paidTo,
          amount:
            Number.isInteger(amount) && amount > 0
              ? centsToInput(amount)
              : undefined,
        }}
        returnTo={returnTo}
        notifyPayeeFor={me.id}
      />
    </>
  );
}
