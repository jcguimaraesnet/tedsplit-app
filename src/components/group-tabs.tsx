"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function GroupTabs({ groupId }: { groupId: string }) {
  const pathname = usePathname();
  const base = `/groups/${groupId}`;
  const tabs = [
    { href: base, label: "Despesas" },
    { href: `${base}/payments`, label: "Pagamentos" },
    { href: `${base}/balances`, label: "Saldos" },
  ];

  return (
    <nav
      aria-label="Seções do grupo"
      className="flex border-b border-rule px-2"
    >
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex min-h-12 flex-1 items-center justify-center text-base outline-none",
              "focus-visible:ring-3 focus-visible:ring-ring/50",
              active ? "font-bold text-ink" : "text-pencil",
            )}
          >
            {t.label}
            {active && (
              <span
                aria-hidden
                className="absolute inset-x-4 bottom-0 h-[3px] rounded-t-full bg-ink"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
