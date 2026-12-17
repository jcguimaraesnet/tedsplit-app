import { Avatar } from "@/components/avatar";
import { FriendLinkActions } from "@/components/friend-forms";
import { SectionTitle, TopBar } from "@/components/layout-parts";
import { MainNav } from "@/components/main-nav";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { colorOfUser, PERSON_COLORS } from "@/lib/format";

export const metadata = { title: "Amigos" };

export default async function Friends() {
  const me = await repo.currentUser();
  const friends = await repo.friendsOf(me.id);
  const link = new URL(
    `/friend/${me.friendCode}`,
    process.env.BETTER_AUTH_URL,
  ).toString();

  return (
    <>
      <TopBar title="Amigos" />
      <section aria-labelledby="link-title" className="px-4 pt-6">
        <h2 id="link-title" className="text-lg font-bold text-ink">
          Seu link de amizade
        </h2>
        <p className="mt-1 mb-4 text-graphite">
          Mande para quem divide contas com você. Quem aceitar vira seu amigo, e
          vocês podem se adicionar nos grupos.
        </p>
        <FriendLinkActions link={link} />
      </section>

      <section aria-labelledby="friends-title" className="pb-8">
        <SectionTitle id="friends-title">
          {friends.length > 0
            ? `Seus amigos (${friends.length})`
            : "Seus amigos"}
        </SectionTitle>
        {friends.length > 0 ? (
          <>
            <ul className="divide-y divide-rule border-y border-rule">
              {friends.map((f) => (
                <li key={f.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar
                    name={f.name}
                    color={colorOfUser(f.id)}
                    emoji={avatarEmoji(f.avatar)}
                  />
                  <span className="min-w-0 flex-1 truncate font-bold text-graphite">
                    {f.name}
                  </span>
                </li>
              ))}
            </ul>
            <p className="px-4 pt-3 text-sm text-pencil">
              Quem entra num grupo com você também vira seu amigo.
            </p>
          </>
        ) : (
          <p className="px-4 text-graphite">
            Você ainda não tem amigos no Ted Split. Mande o seu link para
            começar.
          </p>
        )}
      </section>
      <MainNav
        current="friends"
        name={me.name}
        color={PERSON_COLORS[0]}
        emoji={avatarEmoji(me.avatar)}
      />
    </>
  );
}
