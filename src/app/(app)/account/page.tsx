import { Bot, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/actions";
import { TopBar } from "@/components/layout-parts";
import { MainNav } from "@/components/main-nav";
import { ProfileForm } from "@/components/simple-forms";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { PERSON_COLORS } from "@/lib/format";
import { vapidPublicKey } from "@/lib/notify";

export const metadata = { title: "Sua conta" };

export default async function Account() {
  const me = await repo.currentUser();
  return (
    <>
      <TopBar
        title="Sua conta"
        right={
          <div className="mr-1 flex items-center gap-0.5">
            <Link
              href="/account/agent-access"
              aria-label="Acesso para agentes"
              title="Acesso para agentes"
              className={topBarButton}
            >
              <Bot aria-hidden className="size-[1.375rem]" />
            </Link>
            <Link
              href="/privacy"
              aria-label="Privacidade e termos"
              title="Privacidade e termos"
              className={topBarButton}
            >
              <ShieldCheck aria-hidden className="size-[1.375rem]" />
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="h-11 rounded-xl px-3 font-bold text-correction outline-none transition-colors hover:bg-correction/10 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Sair
              </button>
            </form>
          </div>
        }
      />
      <ProfileForm
        initial={{
          name: me.name,
          email: me.email,
          pixKey: me.pixKey,
          avatar: me.avatar ?? null,
        }}
        vapidKey={vapidPublicKey}
      />
      <MainNav
        current="account"
        name={me.name}
        color={PERSON_COLORS[0]}
        emoji={avatarEmoji(me.avatar)}
      />
    </>
  );
}

const topBarButton =
  "inline-flex size-11 items-center justify-center rounded-xl text-ink outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50";
