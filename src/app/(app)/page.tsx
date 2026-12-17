import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { GroupAvatar } from "@/components/group-avatar";
import { ActionBar } from "@/components/layout-parts";
import { ProfileMenu } from "@/components/profile-menu";
import { SplitBar } from "@/components/split-bar";
import { TedLogo } from "@/components/ted-logo";
import { Button } from "@/components/ui/button";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { colorInGroup, PERSON_COLORS, plural } from "@/lib/format";

export default async function Home() {
  const me = await repo.currentUser();
  const allGroups = await repo.groupsOfUser(me.id);
  const users = await repo.usersById(
    allGroups.flatMap((g) => g.members.map((m) => m.userId)),
  );
  const groups = allGroups.filter((g) => !g.archivedAt);
  const archivedCount = allGroups.length - groups.length;

  return (
    <>
      <header className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        <TedLogo />
        <ProfileMenu
          name={me.name}
          color={PERSON_COLORS[0]}
          emoji={avatarEmoji(me.avatar)}
        />
      </header>

      <main className="flex-1 pb-4">
        <h1 className="px-4 pt-4 pb-3 text-[1.75rem] leading-tight font-bold text-ink">
          Seus grupos
        </h1>

        {groups.length === 0 ? (
          <div className="px-4 py-10">
            <p className="text-lg text-graphite">
              Você ainda não está em nenhum grupo.
            </p>
            <p className="mt-1 text-pencil">
              Crie um para o próximo evento. Quem já é seu amigo no Ted Split
              também pode te adicionar nos grupos dele.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {groups.map((g) => {
              const mine = g.members.find((m) => m.userId === me.id);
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
                    className="flex items-center gap-3 px-4 py-4 outline-none focus-visible:bg-secondary active:bg-secondary"
                  >
                    <GroupAvatar name={g.name} avatar={g.avatar} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-bold text-ink">
                        {g.name}
                      </p>
                      <p className="mt-0.5 text-sm text-pencil">
                        {plural(g.members.length, "pessoa", "pessoas")}
                        {", "}
                        {mine?.role === "participant"
                          ? `você participa com ${plural(mine.shares, "cota", "cotas")}`
                          : "você só acompanha"}
                      </p>
                      <SplitBar
                        segments={segments}
                        size="thin"
                        className="mt-3"
                      />
                    </div>
                    <ChevronRight
                      aria-hidden
                      className="size-5 shrink-0 text-pencil"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {archivedCount > 0 && (
          <p className="px-4 pt-6 text-center text-sm">
            <Link
              href="/archived"
              className="text-pencil underline decoration-rule underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {archivedCount === 1
                ? "1 grupo arquivado"
                : `${archivedCount} grupos arquivados`}
            </Link>
          </p>
        )}
      </main>

      <ActionBar>
        <Button asChild size="lg" className="w-full">
          <Link href="/groups/new">
            <Plus />
            Criar grupo
          </Link>
        </Button>
      </ActionBar>
    </>
  );
}
