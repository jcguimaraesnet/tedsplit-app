"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";
import { toast } from "sonner";
import type { FormState } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/**
 * A button that asks for confirmation before acting: deleting an expense,
 * deleting a payment, deleting or archiving a group. Everything is logged in the
 * activity feed. "danger" is for what cannot be undone; "neutral" for what can.
 */
export function ConfirmAction({
  label,
  title,
  description,
  confirmLabel,
  successNotice,
  action,
  redirectTo,
  trigger = "button",
  tone = "danger",
}: {
  label: string;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  successNotice: string;
  action: () => Promise<FormState>;
  redirectTo?: string;
  trigger?: "button" | "link";
  tone?: "danger" | "neutral";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {trigger === "link" ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-correction"
          >
            {label}
          </Button>
        ) : (
          <Button
            type="button"
            variant={tone === "danger" ? "destructive" : "outline"}
            size="lg"
            className="w-full"
          >
            {label}
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Voltar</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            variant={tone === "danger" ? "destructive" : "default"}
            onClick={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const result = await action();
                if (result.ok) {
                  setOpen(false);
                  toast.success(successNotice);
                  if (redirectTo) router.replace(redirectTo);
                  else router.refresh();
                } else {
                  toast.error(
                    result.message ?? "Não deu certo. Tente de novo.",
                  );
                }
              });
            }}
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
