import Link from "next/link";
import { TedLogo } from "@/components/ted-logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col px-4 py-12">
      <TedLogo />
      <h1 className="mt-8 text-2xl font-bold text-ink">
        Esta página não existe, ou você não faz parte deste grupo.
      </h1>
      <p className="mt-2 mb-6 text-graphite">
        Se alguém te mandou um link, confira se ele chegou inteiro.
      </p>
      <Button asChild variant="outline" className="self-start">
        <Link href="/">Ir para seus grupos</Link>
      </Button>
    </main>
  );
}
