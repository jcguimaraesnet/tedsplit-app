import type { PersonColor } from "@/lib/format";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Participants get a filled circle in their color; viewers only the outline.
 * Inside goes the avatar the person picked (an emoji) or, if none, their initials.
 */
export function Avatar({
  name,
  color,
  emoji,
  viewer = false,
  size = "md",
  className,
}: {
  name: string;
  color: PersonColor;
  emoji?: string | null;
  viewer?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold leading-none",
        size === "sm" && (emoji ? "size-7 text-base" : "size-7 text-[0.7rem]"),
        size === "md" && (emoji ? "size-10 text-xl" : "size-10 text-sm"),
        size === "lg" && (emoji ? "size-14 text-3xl" : "size-14 text-lg"),
        viewer && "border-2 bg-paper",
        className,
      )}
      style={
        viewer
          ? { borderColor: color.background, color: color.background }
          : { backgroundColor: color.background, color: color.text }
      }
    >
      {emoji ?? initials(name)}
    </span>
  );
}
