// Avatars people can pick instead of their initials. They are generic themes
// drawn with the device's own emoji: no licensed characters (see docs/design.md).

export const AVATARS = [
  { id: "ocean", label: "Oceano", emoji: "🌊" },
  { id: "hero", label: "Super-herói", emoji: "🦸" },
  { id: "mouse", label: "Ratinho", emoji: "🐭" },
  { id: "big-dog", label: "Cachorrão", emoji: "🐕" },
  { id: "puppy", label: "Filhote", emoji: "🐶" },
  { id: "pirate", label: "Pirata", emoji: "🏴‍☠️" },
  { id: "dinosaur", label: "Dinossauro", emoji: "🦖" },
  { id: "mermaid", label: "Sereia", emoji: "🧜‍♀️" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

export const AVATAR_IDS = AVATARS.map((a) => a.id) as [AvatarId, ...AvatarId[]];

/** The emoji for an avatar id, or null when the person uses their initials. */
export function avatarEmoji(id: string | null | undefined): string | null {
  return AVATARS.find((a) => a.id === id)?.emoji ?? null;
}

// Group avatars: picked when the group is created.

export const GROUP_AVATARS = [
  { id: "trip", label: "Viagem", emoji: "✈️" },
  { id: "party", label: "Festa", emoji: "🎉" },
  { id: "carnival", label: "Carnaval", emoji: "🎭" },
  { id: "birthday", label: "Aniversário", emoji: "🎂" },
  { id: "pizza", label: "Pizza", emoji: "🍕" },
  { id: "burger", label: "Hambúrguer", emoji: "🍔" },
] as const;

export type GroupAvatarId = (typeof GROUP_AVATARS)[number]["id"];

export const GROUP_AVATAR_IDS = GROUP_AVATARS.map((a) => a.id) as [
  GroupAvatarId,
  ...GroupAvatarId[],
];

/** The emoji for a group avatar id, or null for groups created without one. */
export function groupAvatarEmoji(id: string | null | undefined): string | null {
  return GROUP_AVATARS.find((a) => a.id === id)?.emoji ?? null;
}
