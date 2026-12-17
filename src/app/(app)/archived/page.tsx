import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { GroupAvatar } from "@/components/group-avatar";
import { TopBar } from "@/components/layout-parts";
import * as repo from "@/lib/data/repository";
import { formatDateTime, plural } from "@/lib/format";

export const metadata = { title: "Grupos arquivados" };

export default async function ArchivedGroups() {
  const me = await repo.currentUser();
  const groups = (await repo.groupsOfUser(me.id))
    .filter((g) => g.archivedAt)
    .sort((a, b) => (b.archivedAt ?? "").localeCompare(a.archivedAt ?? ""));

  return (
    <>
      <TopBar title="Grupos arquivados" backHref="/" />
      <main className="flex-1 pb-8">
        {groups.length === 0 ? (
          <p className="px-4 py-8 text-graphite">
            Nenhum grupo arquivado. Um grupo pode ser arquivado no rateio,
            quando todos os saldos estiverem quitados.
          </p>
        ) : (
          <>
            <p className="px-4 pt-4 pb-3 text-sm text-pencil">
              Grupos com as contas quitadas. Dá para consultar tudo e
              desarquivar dentro do grupo.
            </p>
            <ul className="divide-y divide-rule border-y border-rule">
              {groups.map((g) => (
                <li key={g.id}>
                  <Link
                    href={`/groups/${g.id}`}
                    className="flex items-center gap-3 px-4 py-4 outline-none focus-visible:bg-secondary active:bg-secondary"
                  >
                    <GroupAvatar name={g.name} avatar={g.avatar} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-lg font-bold text-graphite">
                        {g.name}
                      </p>
                      <p className="mt-0.5 text-sm text-pencil">
                        {plural(g.members.length, "pessoa", "pessoas")},
                        arquivado em{" "}
                        {formatDateTime(g.archivedAt ?? "").split(",")[0]}
                      </p>
                    </div>
                    <ChevronRight
                      aria-hidden
                      className="size-5 shrink-0 text-pencil"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  );
}
