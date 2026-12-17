import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Screens are on paper, or on the desk when their content sits on cards
 * (the home screen and the group's tabs).
 */
export type ScreenTone = "paper" | "desk";

/** Header for inner screens: back link, title and an optional action on the right. */
export function TopBar({
  title,
  backHref,
  right,
  leading,
  tone = "paper",
}: {
  title: string;
  backHref?: string;
  right?: ReactNode;
  /** Shown right before the title, like the group's avatar. */
  leading?: ReactNode;
  tone?: ScreenTone;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-10 flex min-h-14 items-center gap-1 px-2 pt-[env(safe-area-inset-top)] backdrop-blur",
        tone === "paper" ? "border-b border-rule bg-paper/95" : "bg-desk/95",
      )}
    >
      {backHref ? (
        <Link
          href={backHref}
          aria-label="Voltar"
          className="inline-flex size-11 items-center justify-center rounded-xl text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft className="size-6" />
        </Link>
      ) : (
        <span className="w-2" />
      )}
      {leading}
      <h1 className="min-w-0 flex-1 truncate text-lg font-bold text-ink">
        {title}
      </h1>
      {right}
    </header>
  );
}

/** Bar pinned to the bottom with the screen's main action, within thumb reach. */
export function ActionBar({
  children,
  className,
  tone = "paper",
}: {
  children: ReactNode;
  className?: string;
  tone?: ScreenTone;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 mt-auto flex gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur",
        tone === "paper" ? "border-t border-rule bg-paper/95" : "bg-desk/95",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Section title inside a screen. */
export function SectionTitle({
  children,
  id,
}: {
  children: ReactNode;
  id?: string;
}) {
  return (
    <h2 id={id} className="px-4 pt-6 pb-2 text-lg font-bold text-ink">
      {children}
    </h2>
  );
}
