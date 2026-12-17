import { Activity, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import type { PersonColor } from "@/lib/format";
import { cn } from "@/lib/utils";

export type MainSection = "groups" | "feed" | "friends" | "account";

/**
 * The main navigation, pinned to the bottom of the four main screens: groups
 * (the home screen), feed, friends and account. Inside a group and on forms
 * there is none. An optional action floats above it, like "Criar grupo".
 */
export function MainNav({
  current,
  name,
  color,
  emoji,
  action,
}: {
  current: MainSection;
  name: string;
  color: PersonColor;
  emoji: string | null;
  action?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-10 mt-auto">
      {action && (
        <div className="pointer-events-none flex justify-end px-4 pb-4 *:pointer-events-auto">
          {action}
        </div>
      )}
      <nav
        aria-label="Navegação principal"
        className="grid grid-cols-4 gap-1 border-t border-rule bg-paper/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur"
      >
        <NavItem
          href="/"
          label="Grupos"
          current={current === "groups"}
          icon={<Users className="size-[1.375rem]" />}
        />
        <NavItem
          href="/activity"
          label="Feed"
          current={current === "feed"}
          icon={<Activity className="size-[1.375rem]" />}
        />
        <NavItem
          href="/friends"
          label="Amigos"
          current={current === "friends"}
          icon={<UserPlus className="size-[1.375rem]" />}
        />
        <NavItem
          href="/account"
          label="Conta"
          current={current === "account"}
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
  current,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  current: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(
        // The hover fills the whole button, a rounded square.
        "group flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[0.8125rem] outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50",
        current ? "font-bold text-ink" : "text-pencil hover:text-ink",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex h-[1.875rem] w-14 items-center justify-center rounded-full transition-colors",
          // The pill marks the current screen. On hover it blends into the
          // button's background, so there is a single hover, the square.
          current && "bg-secondary",
        )}
      >
        {icon}
      </span>
      {label}
    </Link>
  );
}
