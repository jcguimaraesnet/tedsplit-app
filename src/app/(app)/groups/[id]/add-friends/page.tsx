import Link from "next/link";
import { redirect } from "next/navigation";
import { AddFriendsForm } from "@/components/friend-forms";
import { TopBar } from "@/components/layout-parts";
import { Button } from "@/components/ui/button";
import { avatarEmoji } from "@/lib/avatars";
import { loadGroup } from "@/lib/data/group-context";
import * as repo from "@/lib/data/repository";
import { colorOfUser } from "@/lib/format";

export const metadata = { title: "Adicionar amigos" };

export default async function AddFriends({
  params,
}: PageProps<"/groups/[id]/add-friends">) {
  const { id } = await params;
  const { group, me } = await loadGroup(id);
  if (group.archivedAt) redirect(`/groups/${group.id}`);
  const friends = await repo.friendsOf(me.id);
  const available = friends.filter(
    (f) => !group.members.some((m) => m.userId === f.id),
  );

  return (
    <>
      <TopBar title="Adicionar amigos" backHref={`/groups/${group.id}/split`} />
      {available.length > 0 ? (
        <>
          <p className="px-4 pt-5 pb-3 text-graphite">
            Escolha quem entra em “{group.name}”.
          </p>
          <AddFriendsForm
            groupId={group.id}
            friends={available.map((f) => ({
              userId: f.id,
              name: f.name,
              color: colorOfUser(f.id),
              emoji: avatarEmoji(f.avatar),
            }))}
          />
        </>
      ) : (
        <main className="flex-1 px-4 py-8">
          <p className="text-lg font-bold text-ink">
            {friends.length === 0
              ? "Você ainda não tem amigos no Ted Split."
              : "Todos os seus amigos já estão no grupo."}
          </p>
          <p className="mt-1 mb-6 text-graphite">
            Mande o seu link de amizade para quem ainda não está aqui.
          </p>
          <Button asChild variant="outline">
            <Link href="/friends">Ir para Amigos</Link>
          </Button>
        </main>
      )}
    </>
  );
}
