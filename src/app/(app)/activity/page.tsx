import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { TopBar } from "@/components/layout-parts";
import { MainNav } from "@/components/main-nav";
import { describeActivity } from "@/lib/activity-text";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { colorInGroup, formatDateTime, PERSON_COLORS } from "@/lib/format";

export const metadata = { title: "Feed" };

/**
 * Everything that happened in the user's groups, newest first. Events stay even
 * when their expense or their group is deleted, so the feed also works as an audit log.
 */
export default async function Feed() {
  const me = await repo.currentUser();
  const entries = await repo.userFeed(me.id);
  // Everyone the feed mentions: who acted, and who an event is about.
  const users = await repo.usersById(
    entries.flatMap((e) => [
      e.actorId,
      ...("userId" in e.event ? [e.event.userId] : []),
      ...("paidBy" in e.event ? [e.event.paidBy, e.event.paidTo] : []),
    ]),
  );
  const nameOf = (id: string) => users[id]?.name ?? "Pessoa removida";

  return (
    <>
      <TopBar title="Feed" />
      <main className="flex-1 pb-8">
        {entries.length === 0 ? (
          <p className="px-4 py-8 text-graphite">
            Nada aconteceu nos seus grupos ainda.
          </p>
        ) : (
          <ol
            aria-label="O que aconteceu nos seus grupos"
            className="divide-y divide-rule border-b border-rule"
          >
            {entries.map((entry) => {
              const member = entry.group?.members.find(
                (m) => m.userId === entry.actorId,
              );
              return (
                <li key={entry.id} className="flex gap-3 px-4 py-3.5">
                  <Avatar
                    name={nameOf(entry.actorId)}
                    emoji={avatarEmoji(users[entry.actorId]?.avatar)}
                    color={
                      entry.group
                        ? colorInGroup(entry.group, entry.actorId)
                        : PERSON_COLORS[0]
                    }
                    viewer={member?.role === "viewer"}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-graphite">
                      {describeActivity(entry, nameOf)}
                    </p>
                    <p className="text-sm text-pencil">
                      {entry.group ? (
                        <Link
                          href={`/groups/${entry.group.id}`}
                          className="font-bold text-ink underline decoration-rule underline-offset-4"
                        >
                          {entry.groupName}
                        </Link>
                      ) : (
                        <span className="font-bold">
                          {entry.groupName} (excluído)
                        </span>
                      )}
                      {", "}
                      <time dateTime={entry.at}>
                        {formatDateTime(entry.at)}
                      </time>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </main>
      <MainNav
        current="feed"
        name={me.name}
        color={PERSON_COLORS[0]}
        emoji={avatarEmoji(me.avatar)}
      />
    </>
  );
}
