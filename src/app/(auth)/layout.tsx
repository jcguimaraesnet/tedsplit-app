import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SplitBar } from "@/components/split-bar";
import { TedLogo } from "@/components/ted-logo";
import { PERSON_COLORS } from "@/lib/format";
import { getSession } from "@/lib/session";

// Example split bar: four people with different shares.
const example = [
  { userId: "a", name: "Ana Souza", shares: 2, color: PERSON_COLORS[0] },
  { userId: "b", name: "Carlos Mendes", shares: 2, color: PERSON_COLORS[1] },
  { userId: "c", name: "Rita Alves", shares: 1, color: PERSON_COLORS[2] },
  { userId: "d", name: "Paulo Nogueira", shares: 3, color: PERSON_COLORS[3] },
];

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (await getSession()) redirect("/");
  return (
    <main className="flex flex-1 flex-col px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-10">
      <Link
        href="/start"
        aria-label="Ted Split, voltar para a abertura"
        className="self-start rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <TedLogo size="lg" />
      </Link>
      <h1 className="mt-10 text-[2.1rem] leading-[1.1] font-bold text-ink">
        O grupo combina, e o Ted divide a conta e lembra quem deve.
      </h1>
      <p className="mt-3 text-lg text-graphite">
        Um app para dividir contas com base em cotas.
      </p>
      <div aria-hidden className="mt-8 mb-10">
        <SplitBar segments={example} size="tall" />
      </div>
      {children}
      <p className="mt-auto pt-10 text-sm text-pencil">
        Ao usar o Ted Split, você aceita os{" "}
        <Link href="/terms" className="font-bold underline underline-offset-4">
          termos de uso
        </Link>{" "}
        e a{" "}
        <Link
          href="/privacy"
          className="font-bold underline underline-offset-4"
        >
          política de privacidade
        </Link>
        .
      </p>
    </main>
  );
}
