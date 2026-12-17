import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { GroupAvatar } from "@/components/group-avatar";
import { MainNav } from "@/components/main-nav";
import { SplitBar } from "@/components/split-bar";
import { TedLogo } from "@/components/ted-logo";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { formatBRL } from "@/lib/domain/money";
import { computeBalances } from "@/lib/domain/split";
import type { Expense, Group, Payment } from "@/lib/domain/types";
import { colorInGroup, firstName, PERSON_COLORS, plural } from "@/lib/format";

/**
 * The card's main line: how many people owe, and what is yours to pay or to
 * receive. Only per group; the home screen never adds groups into a total.
 */
function groupStatus(
  group: Group,
  meId: string,
  ledger: { expenses: Expense[]; payments: Payment[] } | undefined,
) {
  if (!ledger || (ledger.expenses.length === 0 && ledger.payments.length === 0))
    return null;
  const { rows } = computeBalances(group, ledger.expenses, ledger.payments);
  const debtors = rows.filter((r) => r.balanceCents < 0).length;
  const cents = rows.find((r) => r.userId === meId)?.balanceCents ?? 0;
  const viewer =
    group.members.find((m) => m.userId === meId)?.role !== "participant";
  return { debtors, cents, viewer };
}

/** Yours, in the design's colors: red pen for what you owe, highlighter for what you get. */
function MyPart({ cents, viewer }: { cents: number; viewer: boolean }) {
  if (cents < 0)
    return (
      <span className="font-bold whitespace-nowrap text-correction">
        Você deve {formatBRL(-cents)}
      </span>
    );
  if (cents > 0)
    return (
      <mark className="rounded bg-highlighter px-0.5 font-bold whitespace-nowrap text-ink">
        Você tem a receber {formatBRL(cents)}
      </mark>
    );
  return (
    <span className="text-graphite">
      {viewer ? "Você só acompanha" : "Você está quite"}
    </span>
  );
}

export default async function Home() {
  const me = await repo.currentUser();
  const allGroups = await repo.groupsOfUser(me.id);
  const users = await repo.usersById(
    allGroups.flatMap((g) => g.members.map((m) => m.userId)),
  );
  const groups = allGroups.filter((g) => !g.archivedAt);
  const archivedCount = allGroups.length - groups.length;
  const ledgers = await repo.ledgersOf(groups.map((g) => g.id));

  return (
    <div className="flex flex-1 flex-col bg-desk">
      <header className="flex items-center px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2">
        <TedLogo />
      </header>

      <main className="flex-1 pb-4">
        <div className="px-5 pt-4 pb-1">
          <p className="text-pencil">Oi, {firstName(me.name)}</p>
          <h1 className="text-[2rem] leading-tight font-extrabold tracking-[-0.01em] text-ink">
            Seus grupos
          </h1>
        </div>

        {groups.length === 0 ? (
          <div className="mx-4 mt-4 rounded-3xl bg-paper p-5 shadow-card">
            <p className="text-lg text-graphite">
              Você ainda não está em nenhum grupo.
            </p>
            <p className="mt-1 text-pencil">
              Crie um para o próximo evento. Quem já é seu amigo no Ted Split
              também pode te adicionar nos grupos dele.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3 px-4 pt-3.5">
            {groups.map((g) => {
              const status = groupStatus(g, me.id, ledgers.get(g.id));
              const segments = g.members
                .filter((m) => m.role === "participant")
                .map((m) => ({
                  userId: m.userId,
                  name: users[m.userId]?.name ?? "",
                  shares: m.shares,
                  color: colorInGroup(g, m.userId),
                }));
              return (
                <li key={g.id}>
                  <Link
                    href={`/groups/${g.id}`}
                    className="flex flex-col gap-4 rounded-3xl bg-paper p-[1.125rem] shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-secondary"
                  >
                    <div className="flex items-center gap-3.5">
                      <GroupAvatar
                        name={g.name}
                        avatar={g.avatar}
                        className="size-12 rounded-[0.875rem] text-[1.625rem]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-lg font-bold text-ink">
                          {g.name}
                        </p>
                        <p className="mt-0.5 text-sm text-pencil">
                          {!status ? (
                            "Nenhuma despesa ainda"
                          ) : status.debtors === 0 ? (
                            "Tudo acertado"
                          ) : (
                            <>
                              {plural(status.debtors, "pessoa", "pessoas")}{" "}
                              devendo ·{" "}
                              <MyPart
                                cents={status.cents}
                                viewer={status.viewer}
                              />
                            </>
                          )}
                        </p>
                      </div>
                      <ChevronRight
                        aria-hidden
                        className="size-5 shrink-0 text-pencil"
                      />
                    </div>
                    <SplitBar segments={segments} size="thin" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {archivedCount > 0 && (
          <p className="px-4 pt-4 text-center text-[0.9375rem]">
            <Link
              href="/archived"
              className="inline-flex min-h-11 items-center px-3 text-ink underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {archivedCount === 1
                ? "1 grupo arquivado"
                : `${archivedCount} grupos arquivados`}
            </Link>
          </p>
        )}
      </main>

      <MainNav
        current="groups"
        name={me.name}
        color={PERSON_COLORS[0]}
        emoji={avatarEmoji(me.avatar)}
        action={
          <Link
            href="/groups/new"
            className="inline-flex h-14 items-center gap-2 rounded-full bg-ink pr-6 pl-5 text-[1.0625rem] font-bold text-primary-foreground shadow-lift outline-none transition-colors hover:bg-ink/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
          >
            <Plus aria-hidden className="size-5" />
            Criar grupo
          </Link>
        }
      />
    </div>
  );
}
