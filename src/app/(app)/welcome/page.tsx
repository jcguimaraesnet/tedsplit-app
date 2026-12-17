import { redirect } from "next/navigation";
import { WelcomeForm } from "@/components/simple-forms";
import { TedLogo } from "@/components/ted-logo";
import * as repo from "@/lib/data/repository";
import { firstName } from "@/lib/format";

export const metadata = { title: "Falta pouco" };

/** Last step after signing up with Google: Pix key and avatar. */
export default async function Welcome({ searchParams }: PageProps<"/welcome">) {
  const { friend } = await searchParams;
  const me = await repo.currentUser({ allowIncomplete: true });
  if (me.pixKey) redirect("/");
  return (
    <>
      <header className="px-4 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <TedLogo />
        <h1 className="mt-8 text-[1.75rem] leading-tight font-bold text-ink">
          Falta pouco, {firstName(me.name)}.
        </h1>
        <p className="mt-2 text-graphite">
          Informe a chave Pix para receber do grupo e, se quiser, escolha um
          avatar.
        </p>
      </header>
      <WelcomeForm
        name={me.name}
        friend={typeof friend === "string" ? friend : undefined}
      />
    </>
  );
}
