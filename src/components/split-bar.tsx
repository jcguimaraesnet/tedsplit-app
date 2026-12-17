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
  const height = tall ? "h-12" : thin ? "h-2.5" : "h-7";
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
          "rounded-md border-2 border-dashed border-rule",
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
      className={cn("flex", thin ? "gap-0.5" : "gap-[3px]", height, className)}
    >
      {segments.map((s, i) => (
        <div
          key={s.userId}
          className={cn(
            "split-segment @container flex min-w-1.5 items-center overflow-hidden font-bold",
            tall ? "text-xs" : "text-[0.6875rem]",
            i === 0 && (thin ? "rounded-l-full" : "rounded-l-md"),
            i === segments.length - 1 &&
              (thin ? "rounded-r-full" : "rounded-r-md"),
          )}
          style={{
            flexGrow: s.shares,
            flexBasis: 0,
            backgroundColor: s.color.background,
            color: s.color.text,
          }}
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
      ))}
    </div>
  );
}
