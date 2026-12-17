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
      className="mx-4 mt-3.5 grid grid-cols-3 gap-1 rounded-2xl bg-rule/60 p-1"
    >
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center justify-center rounded-xl text-[0.9375rem] outline-none",
              "focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "bg-paper font-bold text-ink shadow-[0_1px_3px_rgb(28_61_150/0.12)]"
                : "text-graphite",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
