"use client";

import { ChevronDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };

/**
 * The feed's filters: one active group and one friend. They live in the URL
 * (?group=…&person=…), so a filtered feed survives a reload and can be shared.
 */
export function FeedFilters({
  groups,
  friends,
  group,
  person,
}: {
  groups: Option[];
  friends: Option[];
  group: string | null;
  person: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function choose(key: "group" | "person", value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <div className="grid grid-cols-2 gap-2 border-b border-rule px-4 py-3">
      <Filter
        label="Filtrar por grupo"
        all="Todos os grupos"
        options={groups}
        value={group ?? ""}
        onChange={(v) => choose("group", v)}
      />
      <Filter
        label="Filtrar por amigo"
        all="Todos os amigos"
        options={friends}
        value={person ?? ""}
        onChange={(v) => choose("person", v)}
      />
    </div>
  );
}

function Filter({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string;
  all: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-11 w-full appearance-none truncate rounded-xl border-2 bg-paper pr-9 pl-3 text-[0.9375rem] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          value ? "border-ink font-bold text-ink" : "border-rule text-graphite",
        )}
      >
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-pencil"
      />
    </div>
  );
}
