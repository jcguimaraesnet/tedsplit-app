import { Plus } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { ActionBar } from "@/components/layout-parts";
import { Button } from "@/components/ui/button";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { firstName, formatDate } from "@/lib/format";

export default async function Expenses({ params }: PageProps<"/groups/[id]">) {
  const { id } = await params;
  const { group, expenses, nameOf, colorOf, avatarOf } = await loadGroup(id);
  const archived = Boolean(group.archivedAt);

  return (
    <>
      <main className="flex-1">
        {expenses.length === 0 ? (
          archived ? (
            <p className="px-4 py-8 text-graphite">
              Este grupo não teve despesas.
            </p>
          ) : (
            <div className="px-4 py-8">
              <p className="text-lg font-bold text-ink">
                Nenhuma despesa ainda.
              </p>
              <p className="mt-1 text-graphite">
                Lance a primeira quando alguém pagar algo do grupo. Ela é
                dividida pelo rateio combinado.
              </p>
            </div>
          )
        ) : (
          <ul
            aria-label="Despesas"
            className="divide-y divide-rule border-b border-rule"
          >
            {expenses.map((e) => {
              const row = (
                <>
                  <Avatar
                    name={nameOf(e.paidBy)}
                    color={colorOf(e.paidBy)}
                    emoji={avatarOf(e.paidBy)}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-graphite">
                      {e.description}
                    </p>
                    <p className="text-sm text-pencil">
                      {firstName(nameOf(e.paidBy))} pagou, {formatDate(e.date)}
                    </p>
                  </div>
                  <p className="money font-bold text-ink">
                    {formatBRL(e.amountCents)}
                  </p>
                </>
              );
              return (
                <li key={e.id}>
                  {archived ? (
                    <div className="flex items-center gap-3 px-4 py-3.5">
                      {row}
                    </div>
                  ) : (
                    <Link
                      href={`/groups/${group.id}/expenses/${e.id}`}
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
      {!archived && (
        <ActionBar>
          <Button asChild size="lg" className="w-full">
            <Link href={`/groups/${group.id}/expenses/new`}>
              <Plus />
              Lançar despesa
            </Link>
          </Button>
        </ActionBar>
      )}
    </>
  );
}
