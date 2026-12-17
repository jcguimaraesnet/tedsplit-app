import Link from "next/link";
import { ArchivedBanner } from "@/components/archived-banner";
import { GroupAvatar } from "@/components/group-avatar";
import { GroupTabs } from "@/components/group-tabs";
import { TopBar } from "@/components/layout-parts";
import { SplitBar } from "@/components/split-bar";
import { Button } from "@/components/ui/button";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { formatDateTime } from "@/lib/format";

export default async function GroupTabsLayout({
  children,
  params,
}: LayoutProps<"/groups/[id]">) {
  const { id } = await params;
  const { group, summary, segments } = await loadGroup(id);
  const viewers = group.members.filter((m) => m.role === "viewer").length;

  return (
    <>
      <TopBar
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
            <Button asChild variant="outline" size="sm" className="mr-2">
              <Link href={`/groups/${group.id}/split`}>Rateio</Link>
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
      <section aria-label="Resumo do grupo" className="px-4 pt-4 pb-5">
        <p className="text-pencil">
          <span className="money text-[1.75rem] leading-none font-extrabold text-ink">
            {formatBRL(summary.totalCents)}
          </span>{" "}
          gastos até agora
        </p>
        <SplitBar segments={segments} className="mt-4" />
        <p className="mt-2 text-sm text-pencil">
          {segments.length === 1
            ? "1 pessoa no rateio"
            : `${segments.length} pessoas no rateio`}
          {viewers > 0 &&
            `, ${viewers} só ${viewers === 1 ? "acompanha" : "acompanham"}`}
        </p>
      </section>
      <GroupTabs groupId={group.id} />
      {children}
    </>
  );
}
