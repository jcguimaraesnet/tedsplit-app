"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { avatarOptions } from "@/components/avatar-picker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * The avatar as one compact row: the current one and "Trocar avatar", which
 * opens the choices in a dialog. Posts `avatar` like AvatarPicker: the avatar
 * id, or an empty string for the initials.
 */
export function AvatarField({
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
  const [value, setValue] = useState(initial ?? "");
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.id === value) ?? options[0];

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name="avatar" value={value} />
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Avatar: ${current.label}. Trocar avatar`}
          className="relative shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <AvatarCircle content={current.content} initials={!current.id} big />
          <span
            aria-hidden
            className="absolute -right-0.5 -bottom-0.5 flex size-7 items-center justify-center rounded-full border-2 border-paper bg-ink text-primary-foreground"
          >
            <Pencil className="size-3.5" />
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-graphite">Avatar</p>
          <p className="text-sm text-pencil">{current.label}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(true)}
          className="rounded-full font-bold"
        >
          Trocar avatar
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-bold text-correction">
          {error}
        </p>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Escolha seu avatar</DialogTitle>
          <DialogDescription className="sr-only">
            Toque num avatar para usar. As iniciais também valem.
          </DialogDescription>
          <div className="grid grid-cols-3 gap-2">
            {options.map((o) => (
              <button
                key={o.id || "initials"}
                type="button"
                aria-pressed={value === o.id}
                onClick={() => {
                  setValue(o.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border-2 border-rule px-1 py-2 text-xs text-pencil outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50",
                  "aria-pressed:border-ink aria-pressed:bg-secondary aria-pressed:font-bold aria-pressed:text-ink",
                )}
              >
                <AvatarCircle content={o.content} initials={!o.id} />
                {o.label}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AvatarCircle({
  content,
  initials,
  big = false,
}: {
  content: string;
  initials: boolean;
  big?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center rounded-full bg-[#2e86ab] leading-none",
        big ? "size-16" : "size-11",
        initials
          ? cn("font-bold text-white", big ? "text-lg" : "text-sm")
          : big
            ? "text-[2rem]"
            : "text-2xl",
      )}
    >
      {content}
    </span>
  );
}
