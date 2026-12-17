import { Activity, Plus, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import type { PersonColor } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Bottom of the home screen: "Criar grupo" floating above the main navigation
 * (groups, feed, friends and account). Only the home screen has it.
 */
export function HomeBottomBar({
  name,
  color,
  emoji,
}: {
  name: string;
  color: PersonColor;
  emoji: string | null;
}) {
  return (
    <div className="sticky bottom-0 z-10 mt-auto">
      <div className="pointer-events-none flex justify-end px-4 pb-4">
        <Link
          href="/groups/new"
          className="pointer-events-auto inline-flex h-14 items-center gap-2 rounded-full bg-ink pr-6 pl-5 text-[1.0625rem] font-bold text-primary-foreground shadow-lift outline-none transition-colors hover:bg-ink/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
        >
          <Plus aria-hidden className="size-5" />
          Criar grupo
        </Link>
      </div>
      <nav
        aria-label="Navegação principal"
        className="grid grid-cols-4 border-t border-rule bg-paper/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur"
      >
        <NavItem
          href="/"
          label="Grupos"
          current
          icon={<Users className="size-[1.375rem]" />}
        />
        <NavItem
          href="/activity"
          label="Feed"
          icon={<Activity className="size-[1.375rem]" />}
        />
        <NavItem
          href="/friends"
          label="Amigos"
          icon={<UserPlus className="size-[1.375rem]" />}
        />
        <NavItem
          href="/account"
          label="Conta"
          icon={<Avatar name={name} color={color} emoji={emoji} size="sm" />}
        />
      </nav>
    </div>
  );
}

function NavItem({
  href,
  label,
  icon,
  current = false,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  current?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[0.8125rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        current ? "font-bold text-ink" : "text-pencil",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex h-[1.875rem] w-14 items-center justify-center rounded-full",
          current && "bg-secondary",
        )}
      >
        {icon}
      </span>
      {label}
    </Link>
  );
}
