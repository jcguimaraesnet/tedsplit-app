"use client";

import { Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  acceptFriendship,
  addFriendsToGroup,
  renewFriendLink,
} from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { ActionBar } from "@/components/layout-parts";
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
import { useFormAction } from "@/components/use-form-action";
import type { PersonColor } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Accepts someone's friend link, then shows the friends list. */
export function AcceptFriendForm({
  code,
  firstName,
}: {
  code: string;
  firstName: string;
}) {
  const router = useRouter();
  const { state, onSubmit, pending } = useFormAction(acceptFriendship);
  useEffect(() => {
    if (state.ok) {
      toast.success(state.message);
      router.replace("/friends");
    }
  }, [state, router]);
  return (
    <form onSubmit={onSubmit} className="contents" noValidate>
      <input type="hidden" name="code" value={code} />
      {state.message && !state.ok && (
        <p role="alert" className="px-4 font-bold text-correction">
          {state.message}
        </p>
      )}
      <ActionBar>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Aceitando…" : `Aceitar amizade de ${firstName}`}
        </Button>
      </ActionBar>
    </form>
  );
}

/** Copies the person's own friend link, or swaps it for a new one. */
const friendLink = (code: string) => `${window.location.origin}/friend/${code}`;
const SEND_HINT = "Mande pelo WhatsApp para quem divide contas com você.";

/**
 * Copies the link of a code still on its way. The write starts inside the tap,
 * because Safari refuses one that starts after the server answers; browsers
 * without promise-based ClipboardItem copy once the code arrives.
 */
function copyWhenReady(renewed: Promise<{ code: string }>): Promise<boolean> {
  const done = (p: Promise<unknown>) =>
    p.then(
      () => true,
      () => false,
    );
  try {
    return done(
      navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": renewed.then(
            (r) => new Blob([friendLink(r.code)], { type: "text/plain" }),
          ),
        }),
      ]),
    );
  } catch {
    return done(
      renewed.then((r) => navigator.clipboard.writeText(friendLink(r.code))),
    );
  }
}

export function FriendLinkActions({ code }: { code: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  async function copy() {
    try {
      await navigator.clipboard.writeText(friendLink(code));
      toast.success("Link de amizade copiado", { description: SEND_HINT });
    } catch {
      toast.error("O navegador não deixou copiar o link.");
    }
  }

  function renew() {
    const renewed = renewFriendLink();
    const copied = copyWhenReady(renewed);
    startTransition(async () => {
      try {
        await renewed;
      } catch {
        toast.error("Não deu para gerar o link. Tente de novo.");
        return;
      }
      setOpen(false);
      if (await copied)
        toast.success("Link novo gerado e copiado", { description: SEND_HINT });
      else
        toast.success("Link novo gerado", {
          description: "Toque em Copiar meu link para copiar.",
        });
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" size="lg" className="w-full" onClick={copy}>
        <Copy />
        Copiar meu link
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button type="button" variant="outline" size="lg" className="w-full">
            Gerar link novo
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gerar um link novo?</AlertDialogTitle>
            <AlertDialogDescription>
              O link atual para de funcionar. Quem ainda não aceitou vai
              precisar do link novo. Os amigos que você já tem continuam. O link
              novo já vai copiado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              disabled={pending}
              onClick={(e) => {
                // Stays open until the new link exists.
                e.preventDefault();
                renew();
              }}
            >
              Gerar link novo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export type FriendOption = {
  userId: string;
  name: string;
  color: PersonColor;
  emoji: string | null;
};

/** Friends to tick, posted as `userId`, one per ticked friend. */
export function FriendChecklist({
  friends,
  legend,
  legendVisible = false,
}: {
  friends: FriendOption[];
  legend: string;
  legendVisible?: boolean;
}) {
  return (
    <fieldset>
      <legend
        className={
          legendVisible
            ? "mb-2 px-4 text-[0.95rem] font-bold text-graphite"
            : "sr-only"
        }
      >
        {legend}
      </legend>
      <ul className="divide-y divide-rule border-y border-rule">
        {friends.map((f) => (
          <li key={f.userId}>
            <label
              className={cn(
                "flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3",
                "has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-focus-visible:ring-inset",
              )}
            >
              <Avatar name={f.name} color={f.color} emoji={f.emoji} />
              <span className="min-w-0 flex-1 truncate font-bold text-graphite">
                {f.name}
              </span>
              <input
                type="checkbox"
                name="userId"
                value={f.userId}
                className="size-5 accent-[var(--ink)]"
              />
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

/** Picks friends to add to a group. They join as viewers. */
export function AddFriendsForm({
  groupId,
  friends,
}: {
  groupId: string;
  friends: FriendOption[];
}) {
  const router = useRouter();
  const { state, onSubmit, pending } = useFormAction(
    addFriendsToGroup.bind(null, groupId),
  );
  useEffect(() => {
    if (state.ok) {
      toast.success(state.message);
      router.replace(`/groups/${groupId}/split`);
    }
  }, [state, router, groupId]);
  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col" noValidate>
      <FriendChecklist friends={friends} legend="Amigos para adicionar" />
      <p className="px-4 pt-4 text-sm text-pencil">
        Quem você adicionar entra só acompanhando, sem mudar nenhum saldo, e
        vira amigo de todo o grupo. Depois, ajuste as cotas no rateio.
      </p>
      {state.message && !state.ok && (
        <p role="alert" className="px-4 pt-3 font-bold text-correction">
          {state.message}
        </p>
      )}
      <ActionBar>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Adicionando…" : "Adicionar ao grupo"}
        </Button>
      </ActionBar>
    </form>
  );
}
