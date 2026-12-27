import Link from "next/link";
import { ArchivedBanner } from "@/components/archived-banner";
import { GroupAvatar } from "@/components/group-avatar";
import { GroupTabs } from "@/components/group-tabs";
import { TopBar } from "@/components/layout-parts";
import { SplitBar } from "@/components/split-bar";
import { Button } from "@/components/ui/button";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { debtorsLine, formatDateTime, plural } from "@/lib/format";

export default async function GroupTabsLayout({
  children,
  params,
}: LayoutProps<"/groups/[id]">) {
  const { id } = await params;
  const { group, summary, segments, expenses, payments } = await loadGroup(id);
  const debtors =
    expenses.length + payments.length === 0
      ? null
      : summary.rows.filter((r) => r.balanceCents < 0).length;

  const totalShares = segments.reduce((sum, s) => sum + s.shares, 0);

  return (
    <div className="flex flex-1 flex-col bg-desk">
      <TopBar
        tone="desk"
        title={group.name}
        leading={
          <GroupAvatar
            name={group.name}
            avatar={group.avatar}
            size="sm"
            className="mr-1"
          />
        }
        backHref={group.archivedAt ? "/archived" : "/"}
        right={
          group.archivedAt ? undefined : (
            <Button
              asChild
              variant="outline"
              className="mr-2 h-10 rounded-full bg-paper px-3.5 font-bold text-ink"
            >
              <Link href={`/groups/${group.id}/split`}>Editar</Link>
            </Button>
          )
        }
      />
      {group.archivedAt && (
        <ArchivedBanner
          groupId={group.id}
          archivedOn={formatDateTime(group.archivedAt).split(",")[0]}
        />
      )}
      <section
        aria-label="Resumo do grupo"
        className="mx-4 mt-2 rounded-3xl bg-paper p-[1.125rem] shadow-card"
      >
        <p className="text-sm text-pencil">Gastos até agora</p>
        <p className="money mt-0.5 text-[2.25rem] leading-[1.1] font-extrabold tracking-[-0.01em] text-ink">
          {formatBRL(summary.totalCents)}
        </p>
        <SplitBar segments={segments} className="mt-4" />
        {/* Before the first expense or payment the tab below already says
            "Nenhuma despesa ainda.", so the card shows only the shares. */}
        <p className="mt-3 text-sm text-pencil">
          {plural(totalShares, "cota", "cotas")}.
          {debtors !== null && ` ${debtorsLine(debtors)}`}
        </p>
      </section>
      <GroupTabs groupId={group.id} />
      {children}
    </div>
  );
}
