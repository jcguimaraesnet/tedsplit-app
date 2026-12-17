import { describe, expect, it } from "vitest";
import { friendPair, friendshipsFromGroups, sameFriendship } from "./friends";
import type { Group } from "./types";

function group(id: string, members: [string, string][]): Group {
  return {
    id,
    name: id,
    createdBy: members[0][0],
    createdAt: "2026-01-01T00:00:00.000Z",
    avatar: null,
    simplifyDebts: true,
    archivedAt: null,
    members: members.map(([userId, joinedAt]) => ({
      userId,
      role: "participant",
      shares: 1,
      joinedAt,
    })),
  };
}

describe("friendships", () => {
  it("keeps the pair in one order, whoever comes first", () => {
    expect(friendPair("u-b", "u-a")).toEqual(["u-a", "u-b"]);
    expect(
      sameFriendship({ userIds: ["u-a", "u-b"], createdAt: "" }, "u-b", "u-a"),
    ).toBe(true);
  });

  it("makes everyone in a group friends, once per pair", () => {
    const fs = friendshipsFromGroups([
      group("g1", [
        ["u-a", "2026-01-01"],
        ["u-b", "2026-01-03"],
        ["u-c", "2026-01-02"],
      ]),
      group("g2", [
        ["u-a", "2026-01-01"],
        ["u-b", "2026-01-02"],
      ]),
    ]);
    expect(fs.map((f) => f.userIds.join("+")).sort()).toEqual([
      "u-a+u-b",
      "u-a+u-c",
      "u-b+u-c",
    ]);
    // u-a and u-b first shared g2, on the 2nd.
    expect(fs.find((f) => f.userIds.join("+") === "u-a+u-b")?.createdAt).toBe(
      "2026-01-02",
    );
  });
});
