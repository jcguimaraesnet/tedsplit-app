import { TopBar } from "@/components/layout-parts";
import { NewGroupForm } from "@/components/simple-forms";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { colorOfUser } from "@/lib/format";

export const metadata = { title: "Criar grupo" };

export default async function NewGroup() {
  const me = await repo.currentUser();
  const friends = await repo.friendsOf(me.id);
  return (
    <>
      <TopBar title="Criar grupo" backHref="/" />
      <NewGroupForm
        friends={friends.map((f) => ({
          userId: f.id,
          name: f.name,
          color: colorOfUser(f.id),
          emoji: avatarEmoji(f.avatar),
        }))}
      />
    </>
  );
}
