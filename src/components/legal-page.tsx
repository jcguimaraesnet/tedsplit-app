import type { ReactNode } from "react";
import { TopBar } from "@/components/layout-parts";

/** Public text page (privacy, terms): readable signed in or not. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  /** Date of the last change, as shown to the reader. */
  updated: string;
  children: ReactNode;
}) {
  return (
    <>
      <TopBar title={title} backHref="/" />
      <article className="flex flex-col gap-4 px-4 pt-6 pb-12 text-graphite">
        <p className="text-sm text-pencil">Última atualização: {updated}.</p>
        {children}
      </article>
    </>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 pt-2">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ children }: { children: ReactNode }) {
  return <ul className="flex list-disc flex-col gap-2 pl-5">{children}</ul>;
}

export const CONTACT_EMAIL = "contato@tedsplit.app";

export function ContactLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="font-bold text-ink underline underline-offset-4"
    >
      {CONTACT_EMAIL}
    </a>
  );
}
