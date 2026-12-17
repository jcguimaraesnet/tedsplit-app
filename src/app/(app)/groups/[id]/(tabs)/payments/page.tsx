import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { firstName, formatDateTime } from "@/lib/format";

export const metadata = { title: "Pagamentos" };

/**
 * Payments recorded in the group, newest first. Like expenses, each one opens
 * a screen to edit or delete it.
 */
export default async function Payments({
  params,
}: PageProps<"/groups/[id]/payments">) {
  const { id } = await params;
  const { group, payments, nameOf, colorOf, avatarOf } = await loadGroup(id);
  const archived = Boolean(group.archivedAt);

  return (
    <main className="flex-1 pb-8">
      {payments.length === 0 ? (
        archived ? (
          <p className="px-4 py-8 text-graphite">
            Este grupo não teve pagamentos.
          </p>
        ) : (
          <div className="px-4 py-8">
            <p className="text-lg font-bold text-ink">
              Nenhum pagamento registrado ainda.
            </p>
            <p className="mt-1 text-graphite">
              Quando alguém acertar o que deve, registre o pagamento em{" "}
              <Link
                href={`/groups/${group.id}/balances`}
                className="font-bold text-ink underline underline-offset-4"
              >
                Saldos
              </Link>
              .
            </p>
          </div>
        )
      ) : (
        <ul
          aria-label="Pagamentos registrados"
          className="divide-y divide-rule border-b border-rule"
        >
          {payments.map((p) => {
            const row = (
              <>
                <Avatar
                  name={nameOf(p.paidBy)}
                  color={colorOf(p.paidBy)}
                  emoji={avatarOf(p.paidBy)}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-graphite">
                    {firstName(nameOf(p.paidBy))} pagou para{" "}
                    {firstName(nameOf(p.paidTo))}
                  </p>
                  <p className="text-sm text-pencil">
                    Registrado por {firstName(nameOf(p.recordedBy))},{" "}
                    {formatDateTime(p.createdAt)}
                  </p>
                </div>
                <p className="money font-bold text-ink">
                  {formatBRL(p.amountCents)}
                </p>
              </>
            );
            return (
              <li key={p.id}>
                {archived ? (
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    {row}
                  </div>
                ) : (
                  <Link
                    href={`/groups/${group.id}/payments/${p.id}`}
                    className="flex items-center gap-3 px-4 py-3.5 outline-none focus-visible:bg-secondary active:bg-secondary"
                  >
                    {row}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
