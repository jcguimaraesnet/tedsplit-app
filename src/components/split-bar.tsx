import type { PersonColor } from "@/lib/format";
import { firstName, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export type SplitBarSegment = {
  userId: string;
  name: string;
  shares: number;
  color: PersonColor;
};

/**
 * The split bar: a strip divided in proportion to each participant's shares.
 * It is the app's signature element (see docs/design.md).
 */
export function SplitBar({
  segments,
  size = "md",
  className,
}: {
  segments: SplitBarSegment[];
  /** thin: strip only, no names (lists). tall: the split screen and the sign-in page. */
  size?: "thin" | "md" | "tall";
  className?: string;
}) {
  const tall = size === "tall";
  const thin = size === "thin";
  const height = tall ? "h-12" : thin ? "h-2.5" : "h-10";
  // Every segment is its own rounded piece, so each person reads as a block.
  const radius = tall
    ? "rounded-[0.875rem]"
    : thin
      ? "rounded-full"
      : "rounded-[0.75rem]";
  const total = segments.reduce((sum, s) => sum + s.shares, 0);
  // Read by screen readers, so it is in pt-BR.
  const label =
    total === 0
      ? "Ninguém participa do rateio ainda"
      : `Rateio: ${segments.map((s) => `${s.name}, ${s.shares} ${s.shares === 1 ? "cota" : "cotas"}`).join("; ")}`;

  if (total === 0) {
    return (
      <div
        role="img"
        aria-label={label}
        className={cn(
          "border-2 border-dashed border-rule",
          radius,
          height,
          className,
        )}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      className={cn("flex", thin ? "gap-[3px]" : "gap-1", height, className)}
    >
      {segments.map((s) => (
        <div
          key={s.userId}
          className="split-segment @container relative min-w-1.5"
          style={{ flexGrow: s.shares, flexBasis: 0 }}
        >
          <div
            className={cn(
              "flex h-full items-center overflow-hidden font-bold",
              tall ? "text-sm" : "text-[0.8125rem]",
              radius,
            )}
            style={{ backgroundColor: s.color.background, color: s.color.text }}
          >
            {/* Each segment is a size container: the first name when there is
                room (cut with an ellipsis if needed), the initials when the
                segment is narrow, one letter when it is tiny, and nothing below that. */}
            {!thin && (
              <>
                <span
                  aria-hidden
                  className="hidden min-w-0 truncate px-1.5 @min-[2.5rem]:block"
                >
                  {firstName(s.name)}
                </span>
                <span
                  aria-hidden
                  className="hidden px-1 @min-[1.5rem]:block @min-[2.5rem]:hidden"
                >
                  {initials(s.name)}
                </span>
                <span
                  aria-hidden
                  className="hidden w-full text-center @min-[0.9rem]:block @min-[1.5rem]:hidden"
                >
                  {initials(s.name).slice(0, 1)}
                </span>
              </>
            )}
          </div>
          {/* The person's shares, on the corner so they never cover the name.
              They reach only into the gap, not over the next segment. */}
          {!thin && (
            <span
              aria-hidden
              className="absolute -top-1.5 -right-1 hidden h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full border-[1.5px] bg-paper px-[3px] text-[0.6875rem] leading-none font-bold text-graphite tabular-nums @min-[0.9rem]:flex"
              style={{ borderColor: s.color.background }}
            >
              {s.shares}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
