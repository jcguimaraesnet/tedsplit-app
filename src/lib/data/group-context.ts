import { notFound } from "next/navigation";
import { cache } from "react";
import type { PersonOption } from "@/components/fields";
import type { SplitBarSegment } from "@/components/split-bar";
import { avatarEmoji } from "@/lib/avatars";
import * as repo from "@/lib/data/repository";
import { computeBalances, groupTransfers } from "@/lib/domain/split";
import { colorInGroup } from "@/lib/format";

/**
 * Everything a group screen needs, loaded once per request.
 * Anyone who is not a member of the group gets a 404.
 */
export const loadGroup = cache(async (groupId: string) => {
  const [group, me] = await Promise.all([
    repo.findGroup(groupId),
    repo.currentUser(),
  ]);
  if (!group) notFound();
  const myMembership = group.members.find((m) => m.userId === me.id);
  if (!myMembership) notFound();
  const users = await repo.usersById(group.members.map((m) => m.userId));

  const [expenses, payments] = await Promise.all([
    repo.groupExpenses(groupId),
    repo.groupPayments(groupId),
  ]);
  const summary = computeBalances(group, expenses, payments);
  const transfers = groupTransfers(group, expenses, payments, summary);

  const nameOf = (id: string) => users[id]?.name ?? "Pessoa removida";
  const colorOf = (id: string) => colorInGroup(group, id);
  const avatarOf = (id: string) => avatarEmoji(users[id]?.avatar);
  const isViewer = (id: string) =>
    group.members.find((m) => m.userId === id)?.role === "viewer";

  const participantMembers = group.members.filter(
    (m) => m.role === "participant",
  );
  // Everyone in the group, in joining order.
  const people: PersonOption[] = group.members.map((m) => ({
    userId: m.userId,
    name: nameOf(m.userId),
    color: colorOf(m.userId),
    emoji: avatarOf(m.userId),
    viewer: m.role === "viewer",
  }));
  // Who the expense and payment screens offer: only people with shares, in
  // alphabetical order. `current` is who the field already holds (when editing,
  // or in a transfer suggested by the balances) and stays, even without shares.
  const peopleWithShares = (current?: string) =>
    people
      .filter((p) => !p.viewer || p.userId === current)
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  const segments: SplitBarSegment[] = participantMembers.map((m) => ({
    userId: m.userId,
    name: nameOf(m.userId),
    shares: m.shares,
    color: colorOf(m.userId),
  }));

  return {
    group,
    me,
    iParticipate: myMembership.role === "participant",
    users,
    nameOf,
    colorOf,
    avatarOf,
    isViewer,
    expenses,
    payments,
    summary,
    transfers,
    people,
    peopleWithShares,
    segments,
  };
});

export type GroupContext = Awaited<ReturnType<typeof loadGroup>>;
