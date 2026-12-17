import { GROUP_AVATARS, groupAvatarEmoji } from "@/lib/avatars";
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

/** Required choice of the group's avatar, posted as `avatar`. */
export function GroupAvatarPicker({
  initial,
  error,
}: {
  initial?: string | null;
  error?: string;
}) {
  return (
    <fieldset
      aria-describedby={error ? "avatar-error" : undefined}
      className="flex flex-col gap-2"
    >
      <legend className="mb-1.5 text-[0.95rem] font-bold text-graphite">
        Avatar do grupo
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {GROUP_AVATARS.map((a) => (
          <label
            key={a.id}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-rule px-1 py-2 text-xs text-pencil",
              "has-checked:border-ink has-checked:bg-secondary has-checked:font-bold has-checked:text-ink",
              "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            )}
          >
            <input
              type="radio"
              name="avatar"
              value={a.id}
              defaultChecked={initial === a.id}
              className="sr-only"
            />
            <span aria-hidden className="text-3xl leading-none">
              {a.emoji}
            </span>
            {a.label}
          </label>
        ))}
      </div>
      {error && (
        <p
          id="avatar-error"
          role="alert"
          className="text-sm font-bold text-correction"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
