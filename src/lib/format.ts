import type { Group } from "@/lib/domain/types";

const TIME_ZONE = "America/Sao_Paulo";

/** "2026-11-20" → "20 de nov." */
export function formatDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** ISO timestamp → "15 de dez., 18:10" in Brasília time. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    timeZone: TIME_ZONE,
  }).format(d);
  const time = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(d);
  return `${day}, ${time}`;
}

/** Today in Brasília time, as YYYY-MM-DD. */
export function todayInBrasilia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
    new Date(),
  );
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** Colored-pencil colors: they identify a person in the split bar and the avatar, nothing else. */
export const PERSON_COLORS = [
  { background: "#2e86ab", text: "#ffffff" },
  { background: "#e07a1f", text: "#2b1600" },
  { background: "#1f8a70", text: "#ffffff" },
  { background: "#8e5bb5", text: "#ffffff" },
  { background: "#c0507e", text: "#ffffff" },
  { background: "#5b8c2a", text: "#ffffff" },
  { background: "#8d6a48", text: "#ffffff" },
  { background: "#b5553c", text: "#ffffff" },
] as const;

export type PersonColor = (typeof PERSON_COLORS)[number];

/** A person's color follows the order in which they joined the group. */
export function colorInGroup(group: Group, userId: string): PersonColor {
  const i = group.members.findIndex((m) => m.userId === userId);
  return PERSON_COLORS[(i < 0 ? 0 : i) % PERSON_COLORS.length];
}

/** pt-BR count with the right noun form: plural(2, "cota", "cotas") → "2 cotas". */
/** A steady color for a person seen outside a group, as in the friends list. */
export function colorOfUser(userId: string): PersonColor {
  let h = 0;
  for (const ch of userId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PERSON_COLORS[h % PERSON_COLORS.length];
}

export function plural(
  n: number,
  singular: string,
  pluralForm: string,
): string {
  return `${n} ${n === 1 ? singular : pluralForm}`;
}

/**
 * A group's state in one line, on the home screen and on the group's
 * summary: "2 pessoas devendo.", "Tudo acertado." or, before any expense or
 * payment (null), "Nenhuma despesa ainda."
 */
export function debtorsLine(debtors: number | null): string {
  if (debtors === null) return "Nenhuma despesa ainda.";
  if (debtors === 0) return "Tudo acertado.";
  return `${plural(debtors, "pessoa", "pessoas")} devendo.`;
}
