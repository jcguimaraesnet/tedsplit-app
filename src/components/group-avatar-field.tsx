"use client";

import { ImagePlus, Pencil } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { GROUP_AVATARS } from "@/lib/avatars";
import { cn } from "@/lib/utils";

/**
 * The group's avatar as one compact row, like the account's avatar
 * (avatar-field.tsx): tapping it opens the choices in a dialog. Required, so
 * it starts empty. Posts `avatar` with the group avatar id.
 */
export function GroupAvatarField({
  initial,
  error,
}: {
  initial?: string | null;
  error?: string;
}) {
  const [value, setValue] = useState(initial ?? "");
  const [open, setOpen] = useState(false);
  const current = GROUP_AVATARS.find((a) => a.id === value);

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name="avatar" value={value} />
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={
          current
            ? `Avatar do grupo: ${current.label}. Trocar avatar`
            : "Avatar do grupo: escolher"
        }
        aria-describedby={error ? "avatar-error" : undefined}
        className="-m-1 flex items-center gap-4 self-start rounded-2xl p-1 pr-3 text-left outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="relative shrink-0">
          <span
            aria-hidden
            className={cn(
              "flex size-16 items-center justify-center rounded-[1.125rem] leading-none",
              current
                ? "bg-secondary text-[2rem]"
                : "border-2 border-dashed border-rule bg-paper text-pencil",
              error && !current && "border-correction",
            )}
          >
            {current ? current.emoji : <ImagePlus className="size-6" />}
          </span>
          <span
            aria-hidden
            className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-paper bg-ink text-primary-foreground"
          >
            <Pencil className="size-3.5" />
          </span>
        </span>
        <span className="min-w-0">
          <span className="block font-bold text-graphite">Avatar do grupo</span>
          <span className="block text-sm text-pencil">
            {current ? current.label : "Toque para escolher"}
          </span>
        </span>
      </button>
      {error && (
        <p
          id="avatar-error"
          role="alert"
          className="text-sm font-bold text-correction"
        >
          {error}
        </p>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Escolha o avatar do grupo</DialogTitle>
          <DialogDescription className="sr-only">
            Toque num avatar para usar no grupo.
          </DialogDescription>
          <div className="grid grid-cols-3 gap-2">
            {GROUP_AVATARS.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={value === a.id}
                onClick={() => {
                  setValue(a.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border-2 border-rule px-1 py-2 text-xs text-pencil outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50",
                  "aria-pressed:border-ink aria-pressed:bg-secondary aria-pressed:font-bold aria-pressed:text-ink",
                )}
              >
                <span aria-hidden className="text-3xl leading-none">
                  {a.emoji}
                </span>
                {a.label}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
