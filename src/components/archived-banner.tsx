"use client";

import { Archive } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { unarchiveGroup } from "@/app/actions";
import { Button } from "@/components/ui/button";

/** Shown at the top of an archived group, which is read-only until unarchived. */
export function ArchivedBanner({
  groupId,
  archivedOn,
}: {
  groupId: string;
  archivedOn: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 border-b border-rule bg-muted px-4 py-2.5">
      <Archive aria-hidden className="size-5 shrink-0 text-pencil" />
      <p className="min-w-0 flex-1 text-sm text-graphite">
        Grupo arquivado em {archivedOn} Dá para ver tudo, mas não mudar nada.
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await unarchiveGroup(groupId);
            if (result.ok) {
              toast.success("Grupo desarquivado");
              router.refresh();
            } else {
              toast.error(result.message ?? "Não deu certo. Tente de novo.");
            }
          })
        }
      >
        Desarquivar
      </Button>
    </div>
  );
}
