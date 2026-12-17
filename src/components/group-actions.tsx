"use client";

import { Archive, Trash2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useTransition } from "react";
import { toast } from "sonner";
import { archiveGroup, deleteGroup, type FormState } from "@/app/actions";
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
import { cn } from "@/lib/utils";

const tileClass =
  "h-auto min-h-16 flex-col gap-1 py-2.5 text-sm [&_svg:not([class*='size-'])]:size-5";

/**
 * Three compact actions for the group: add friends, archive and delete. Archive
 * and delete ask for confirmation; when they are not allowed yet, tapping
 * explains why.
 */
export function GroupActions({
  groupId,
  groupName,
  archiveBlockedReason,
  deleteBlockedReason,
}: {
  groupId: string;
  groupName: string;
  /** Why the group cannot be archived yet, or null when it can. */
  archiveBlockedReason: string | null;
  /** Why the group cannot be deleted yet, or null when it can. */
  deleteBlockedReason: string | null;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <Button asChild variant="outline" className={tileClass}>
        <Link href={`/groups/${groupId}/add-friends`}>
          <UserPlus />
          Adicionar
        </Link>
      </Button>

      <GuardedConfirm
        icon={<Archive />}
        label="Arquivar"
        blockedReason={archiveBlockedReason}
        title={`Arquivar o grupo “${groupName}”?`}
        description="O grupo sai da lista de todos os membros e fica só para consulta, nos grupos arquivados. Dá para desarquivar depois."
        confirmLabel="Arquivar grupo"
        successNotice="Grupo arquivado"
        action={() => archiveGroup(groupId)}
        danger={false}
      />

      <GuardedConfirm
        icon={<Trash2 />}
        label="Excluir"
        blockedReason={deleteBlockedReason}
        title={`Excluir o grupo “${groupName}”?`}
        description="O grupo some para todos os membros e não dá para desfazer. O que aconteceu nele continua no feed de cada um."
        confirmLabel="Excluir grupo"
        successNotice="Grupo excluído"
        action={() => deleteGroup(groupId)}
        danger
      />
    </div>
  );
}

function GuardedConfirm({
  icon,
  label,
  blockedReason,
  title,
  description,
  confirmLabel,
  successNotice,
  action,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  blockedReason: string | null;
  title: string;
  description: string;
  confirmLabel: string;
  successNotice: string;
  action: () => Promise<FormState>;
  danger: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const reasonId = useId();
  const tile = cn(
    tileClass,
    danger && "text-correction hover:text-correction",
    blockedReason && "opacity-60",
  );

  if (blockedReason) {
    return (
      <>
        <Button
          type="button"
          variant="outline"
          className={tile}
          aria-describedby={reasonId}
          onClick={() => toast.info(blockedReason)}
        >
          {icon}
          {label}
        </Button>
        <span id={reasonId} className="sr-only">
          {blockedReason}
        </span>
      </>
    );
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" className={tile}>
          {icon}
          {label}
        </Button>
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
            variant={danger ? "destructive" : "default"}
            onClick={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const result = await action();
                if (result.ok) {
                  toast.success(successNotice);
                  router.replace("/");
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
