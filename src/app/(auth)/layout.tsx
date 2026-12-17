import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { ExampleSplit, riseClass, Slogan } from "@/components/example-split";
import { TedLogo } from "@/components/ted-logo";
import { getSession } from "@/lib/session";
import { cn } from "@/lib/utils";

// The sign-in screens (sign in, sign up, a friend's invite, password reset)
// tell the opening's story: the slogan and the same sample split, in motion.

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
      <h1
        className={cn(
          "mt-9 text-[1.75rem] leading-[1.15] font-extrabold tracking-[-0.01em] text-ink",
          riseClass,
        )}
        style={{ animationDelay: "0.1s" }}
      >
        <Slogan sweepDelay={1.6} />
      </h1>
      <ExampleSplit delay={0.4} className="mt-7 mb-10" />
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
