import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { AcceptFriendForm } from "@/components/friend-forms";
import { TopBar } from "@/components/layout-parts";
import { Button } from "@/components/ui/button";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { colorOfUser, firstName } from "@/lib/format";

export const metadata = { title: "Convite de amizade" };

/** Someone's friend link: accept the friendship, or sign up from it. */
export default async function FriendInvite({
  params,
}: PageProps<"/friend/[code]">) {
  const { code } = await params;
  const [owner, me] = await Promise.all([
    repo.findUserByFriendCode(code),
    repo.currentUser(),
  ]);

  if (!owner) {
    return (
      <>
        <TopBar title="Convite de amizade" backHref="/" />
        <main className="flex-1 px-4 py-8">
          <p className="text-lg font-bold text-ink">
            Este link de amizade não vale mais.
          </p>
          <p className="mt-1 mb-6 text-graphite">
            Peça um link novo a quem te convidou.
          </p>
          <Button asChild variant="outline">
            <Link href="/">Ir para seus grupos</Link>
          </Button>
        </main>
      </>
    );
  }

  if (owner.id === me.id) redirect("/friends");
  const already = await repo.areFriends(owner.id, me.id);
  const name = firstName(owner.name);

  return (
    <>
      <TopBar title="Convite de amizade" backHref="/" />
      <section className="flex flex-col items-center px-4 pt-10 text-center">
        <Avatar
          name={owner.name}
          color={colorOfUser(owner.id)}
          emoji={avatarEmoji(owner.avatar)}
          size="lg"
        />
        <h2 className="mt-4 text-[1.75rem] leading-tight font-bold text-ink">
          {owner.name}
        </h2>
        {already ? (
          <>
            <p className="mt-2 text-graphite">
              Você e {name} já são amigos no Ted Split.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/friends">Ver seus amigos</Link>
            </Button>
          </>
        ) : (
          <>
            <p className="mt-2 max-w-sm text-graphite">
              Ao aceitar, vocês entram na lista de amigos um do outro e podem se
              adicionar nos grupos, sem convite a cada evento.
            </p>
            {/* With real sign-in, only people without a session see this. */}
            <p className="mt-6 text-sm text-pencil">
              Ainda não usa o Ted Split?{" "}
              <Link
                href={`/sign-up?friend=${encodeURIComponent(code)}`}
                className="font-bold text-ink underline underline-offset-4"
              >
                Criar conta
              </Link>
            </p>
          </>
        )}
      </section>
      {!already && <AcceptFriendForm code={code} firstName={name} />}
    </>
  );
}
