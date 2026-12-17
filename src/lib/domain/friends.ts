import type { Friendship, Group } from "./types";

/** The two ids in the order a Friendship keeps them. */
export function friendPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

export function sameFriendship(f: Friendship, a: string, b: string): boolean {
  const [x, y] = friendPair(a, b);
  return f.userIds[0] === x && f.userIds[1] === y;
}

/**
 * Everyone who shares a group is friends: one friendship per pair, dated from
 * when the later of the two joined the first group they shared.
 */
export function friendshipsFromGroups(groups: Group[]): Friendship[] {
  const byPair = new Map<string, Friendship>();
  for (const g of groups) {
    for (const m of g.members) {
      for (const n of g.members) {
        if (m.userId >= n.userId) continue;
        const key = `${m.userId}|${n.userId}`;
        const since = m.joinedAt > n.joinedAt ? m.joinedAt : n.joinedAt;
        const known = byPair.get(key);
        if (!known || since < known.createdAt) {
          byPair.set(key, { userIds: [m.userId, n.userId], createdAt: since });
        }
      }
    }
  }
  return [...byPair.values()];
}
