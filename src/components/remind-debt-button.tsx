"use client";

import { BellRing } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { remindDebt } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * A quiet icon next to a debt owed to you: sends the debtor a reminder, once a
 * day. Once used, it fades and tapping it says why.
 */
export function RemindDebtButton({
  groupId,
  debtorId,
  debtorName,
  remindedToday,
}: {
  groupId: string;
  debtorId: string;
  debtorName: string;
  remindedToday: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const label = remindedToday
    ? `Você já lembrou ${debtorName} hoje`
    : `Lembrar ${debtorName} da dívida`;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn(
        "shrink-0 rounded-[0.875rem] text-ink",
        remindedToday && "opacity-40",
      )}
      aria-label={label}
      title={label}
      disabled={pending}
      onClick={() => {
        if (remindedToday) {
          toast.info(
            `Você já lembrou ${debtorName} hoje. Dá para lembrar de novo amanhã.`,
          );
          return;
        }
        startTransition(async () => {
          const result = await remindDebt(groupId, debtorId);
          if (result.ok) toast.success(result.message);
          else toast.error(result.message ?? "Não deu certo. Tente de novo.");
        });
      }}
    >
      <BellRing />
    </Button>
  );
}
