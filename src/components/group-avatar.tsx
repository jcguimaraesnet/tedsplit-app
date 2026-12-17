import { groupAvatarEmoji } from "@/lib/avatars";
import { cn } from "@/lib/utils";

/** The group's avatar: its emoji on a light ink tint, or its first letter. */
export function GroupAvatar({
  name,
  avatar,
  size = "md",
  className,
}: {
  name: string;
  avatar: string | null | undefined;
  size?: "sm" | "md";
  className?: string;
}) {
  const emoji = groupAvatarEmoji(avatar);
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-2xl bg-secondary leading-none",
        size === "sm" ? "size-8 text-lg" : "size-11 text-2xl",
        !emoji && "font-bold text-ink",
        !emoji && (size === "sm" ? "text-sm" : "text-lg"),
        className,
      )}
    >
      {emoji ?? name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
