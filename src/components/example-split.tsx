import { PERSON_COLORS, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import styles from "./example-split.module.css";

// The sample split and the slogan, shared by the opening (/start) and the
// sign-in screens, so both tell the same story.

// Four people, eight shares: the same 8 the opening's conversation divides
// the rent by. Rafa, the only one with a single share, has the shortest name.
const example = [
  { name: "Michelle", shares: 2, color: PERSON_COLORS[0] },
  { name: "Rafa", shares: 1, color: PERSON_COLORS[1] },
  { name: "André", shares: 2, color: PERSON_COLORS[2] },
  { name: "Fabiana", shares: 3, color: PERSON_COLORS[4] },
];

/**
 * The split bar, built segment by segment from `delay` (seconds), with each
 * one's shares rising below it a little later.
 */
export function ExampleSplit({
  delay = 1.1,
  className,
}: {
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("relative z-10 w-full", className)}>
      <div
        role="img"
        aria-label={`Rateio de exemplo: ${example.map((p) => `${p.name}, ${plural(p.shares, "cota", "cotas")}`).join("; ")}`}
        className="flex h-11 gap-1 lg:h-12"
      >
        {example.map((p, i) => (
          <span
            key={p.name}
            aria-hidden
            className={cn(
              "flex min-w-0 items-center overflow-hidden rounded-xl px-1 text-[0.8125rem] font-extrabold whitespace-nowrap min-[360px]:px-1.5 min-[400px]:px-2 lg:px-3 lg:text-base",
              styles.grow,
            )}
            style={{
              flexGrow: p.shares,
              flexBasis: 0,
              backgroundColor: p.color.background,
              color: p.color.text,
              animationDelay: `${delay + i * 0.15}s`,
            }}
          >
            {p.name}
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className={cn(
          "mt-1.5 flex gap-1 text-[0.8125rem] whitespace-nowrap text-pencil lg:text-sm",
          styles.rise,
        )}
        style={{ animationDelay: `${delay + 0.9}s` }}
      >
        {example.map((p) => (
          <span
            key={p.name}
            className="pl-0.5"
            style={{ flexGrow: p.shares, flexBasis: 0 }}
          >
            {plural(p.shares, "cota", "cotas")}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The slogan's words; the highlighter sweeps under the end at `sweepDelay` (seconds). */
export function Slogan({ sweepDelay }: { sweepDelay: number }) {
  return (
    <>
      Um app de rateio de contas para você conversar na{" "}
      <span
        className={styles.highlight}
        style={{ animationDelay: `${sweepDelay}s` }}
      >
        sua inteligência artificial.
      </span>
    </>
  );
}

/** For a block that rises into place, like the slogan's paragraph. */
export const riseClass = styles.rise;
