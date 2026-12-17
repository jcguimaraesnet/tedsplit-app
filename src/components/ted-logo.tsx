import { cn } from "@/lib/utils";

/**
 * Ted, the group's AI agent everyone already knows from WhatsApp, drawn as a
 * small robot. Its mouth is the split bar: three people, three shares.
 */
export function TedMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 44"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <line
        x1="24"
        y1="9"
        x2="24"
        y2="5"
        stroke="var(--ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="4" r="3" fill="var(--ink)" />
      <rect x="2.5" y="20" width="5" height="11" rx="2.5" fill="var(--ink)" />
      <rect x="40.5" y="20" width="5" height="11" rx="2.5" fill="var(--ink)" />
      <rect x="6" y="9" width="36" height="33" rx="11" fill="var(--ink)" />
      <circle cx="17" cy="21" r="4" fill="#ffffff" />
      <circle cx="31" cy="21" r="4" fill="#ffffff" />
      <circle cx="17.8" cy="21.6" r="1.7" fill="var(--ink)" />
      <circle cx="31.8" cy="21.6" r="1.7" fill="var(--ink)" />
      <rect x="12" y="28.5" width="24" height="8" rx="4" fill="#ffffff" />
      <rect x="14" y="30.5" width="8" height="4" rx="1.2" fill="#2e86ab" />
      <rect x="22.8" y="30.5" width="4" height="4" rx="1.2" fill="#e07a1f" />
      <rect x="27.6" y="30.5" width="6.4" height="4" rx="1.2" fill="#1f8a70" />
    </svg>
  );
}

/** The robot next to the "Ted Split" wordmark. */
export function TedLogo({
  size = "md",
  className,
}: {
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-extrabold tracking-tight text-ink",
        size === "md" ? "gap-2 text-xl" : "gap-2.5 text-2xl",
        className,
      )}
    >
      <TedMark className={size === "md" ? "size-8" : "size-11"} />
      Ted Split
    </span>
  );
}
