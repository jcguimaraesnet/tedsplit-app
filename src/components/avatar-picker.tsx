import { AVATARS } from "@/lib/avatars";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The initials, then every avatar: what the pickers offer. */
export function avatarOptions(name: string) {
  return [
    { id: "", label: "Iniciais", content: initials(name) || "AB" },
    ...AVATARS.map((a) => ({ id: a.id, label: a.label, content: a.emoji })),
  ];
}

/**
 * Radio grid to pick an avatar, or keep the initials. Posts `avatar` with the
 * avatar id, or an empty string for the initials.
 */
export function AvatarPicker({
  initial,
  name = "",
  error,
}: {
  initial?: string | null;
  /** The person's name, to preview the initials option. */
  name?: string;
  error?: string;
}) {
  const options = avatarOptions(name);

  return (
    <fieldset
      aria-describedby={error ? "avatar-error" : undefined}
      className="flex flex-col gap-2"
    >
      <legend className="mb-1.5 text-[0.95rem] font-bold text-graphite">
        Avatar
      </legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <label
            key={o.id || "initials"}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-rule px-1 py-2 text-xs text-pencil",
              "has-checked:border-ink has-checked:bg-secondary has-checked:font-bold has-checked:text-ink",
              "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            )}
          >
            <input
              type="radio"
              name="avatar"
              value={o.id}
              defaultChecked={(initial ?? "") === o.id}
              className="sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "flex size-11 items-center justify-center rounded-full bg-[#2e86ab] leading-none",
                o.id ? "text-2xl" : "text-sm font-bold text-white",
              )}
            >
              {o.content}
            </span>
            {o.label}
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
