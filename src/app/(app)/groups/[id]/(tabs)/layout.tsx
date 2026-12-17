import Link from "next/link";
import { ArchivedBanner } from "@/components/archived-banner";
import { Avatar } from "@/components/avatar";
import { GroupAvatar } from "@/components/group-avatar";
import { GroupTabs } from "@/components/group-tabs";
import { TopBar } from "@/components/layout-parts";
import { SplitBar } from "@/components/split-bar";
import { Button } from "@/components/ui/button";
import { loadGroup } from "@/lib/data/group-context";
import { formatBRL } from "@/lib/domain/money";
import { formatDateTime, plural } from "@/lib/format";

export default async function GroupTabsLayout({
  children,
  params,
}: LayoutProps<"/groups/[id]">) {
  const { id } = await params;
  const { group, summary, segments, nameOf, colorOf, avatarOf } =
    await loadGroup(id);
  const viewers = group.members.filter((m) => m.role === "viewer");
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
      <section
        aria-label="Resumo do grupo"
        className="mx-4 mt-2 rounded-3xl bg-paper p-[1.125rem] shadow-card"
      >
        <p className="text-sm text-pencil">Gastos até agora</p>
        <p className="money mt-0.5 text-[2.25rem] leading-[1.1] font-extrabold tracking-[-0.01em] text-ink">
          {formatBRL(summary.totalCents)}
        </p>
        <SplitBar segments={segments} className="mt-3.5" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm text-pencil">
            {plural(totalShares, "cota", "cotas")}
            {` · ${segments.length} no rateio`}
            {viewers.length > 0 &&
              ` · ${viewers.length} ${viewers.length === 1 ? "acompanha" : "acompanham"}`}
          </p>
          {viewers.length > 0 && (
            <div className="flex shrink-0 -space-x-1.5">
              {viewers.map((v) => (
                <Avatar
                  key={v.userId}
                  name={nameOf(v.userId)}
                  color={colorOf(v.userId)}
                  emoji={avatarOf(v.userId)}
                  viewer
                  size="sm"
                  className="ring-2 ring-paper"
                />
              ))}
            </div>
          )}
        </div>
      </section>
      <GroupTabs groupId={group.id} />
      {children}
    </div>
  );
}
