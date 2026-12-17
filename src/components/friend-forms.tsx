"use client";

import { Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { acceptFriendship, addFriendsToGroup } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { ActionBar } from "@/components/layout-parts";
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

const SEND_HINT = "Mande pelo WhatsApp para quem divide contas com você.";

/**
 * The person's own friend link, written out so they see what they send, and
 * a button to copy it. The link never changes.
 */
export function FriendLinkActions({ link }: { link: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link de amizade copiado", { description: SEND_HINT });
    } catch {
      toast.error("O navegador não deixou copiar o link.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="rounded-xl bg-secondary px-4 py-3 font-bold break-all text-ink select-all">
        {link}
      </p>
      <Button type="button" size="lg" className="w-full" onClick={copy}>
        <Copy />
        Copiar meu link
      </Button>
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
