"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Minus, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useTransition } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { saveGroup } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { ActionBar } from "@/components/layout-parts";
import { SplitBar } from "@/components/split-bar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { PersonColor } from "@/lib/format";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Dê um nome ao grupo.")
    .max(60, "Use até 60 caracteres."),
  simplifyDebts: z.boolean(),
  members: z
    .array(
      z.object({
        userId: z.string(),
        role: z.enum(["participant", "viewer"]),
        shares: z.number().int().min(1).max(99),
      }),
    )
    .refine(
      (ms) => ms.some((m) => m.role === "participant"),
      "Pelo menos uma pessoa precisa participar do rateio.",
    ),
});

type Values = z.infer<typeof schema>;
type Person = {
  userId: string;
  name: string;
  color: PersonColor;
  emoji: string | null;
  isMe: boolean;
};

/**
 * The group's edit screen: its name, in the top bar, and its split, one row
 * per member with a shares stepper next to the name. Zero shares means the
 * member only follows the group ("só acompanha"). The split bar updates live.
 */
export function SplitForm({
  groupId,
  backHref,
  people,
  initial,
  children,
}: {
  groupId: string;
  backHref: string;
  people: Person[];
  initial: Values;
  /** Extra content before the save button (the invite). */
  children?: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { control, handleSubmit, setValue, register, formState } =
    useForm<Values>({
      resolver: zodResolver(schema),
      defaultValues: initial,
    });
  const { fields } = useFieldArray({ control, name: "members" });
  const members = useWatch({ control, name: "members" });

  const person = (id: string) => people.find((p) => p.userId === id);
  const segments = members
    .filter((m) => m.role === "participant")
    .map((m) => ({
      userId: m.userId,
      name: person(m.userId)?.name ?? "",
      shares: m.shares,
      color: person(m.userId)?.color ?? people[0].color,
    }));
  const total = segments.reduce((sum, s) => sum + s.shares, 0);
  const formError =
    formState.errors.members?.root?.message ??
    formState.errors.members?.message;

  const save = handleSubmit((values) =>
    startTransition(async () => {
      const result = await saveGroup(groupId, values);
      if (result.ok) {
        toast.success("Grupo salvo");
        router.replace(`/groups/${groupId}/balances`);
      } else {
        toast.error(result.message ?? "Não deu para salvar o grupo.");
      }
    }),
  );

  return (
    <form onSubmit={save} className="flex flex-1 flex-col" noValidate>
      {/* The top bar holds the group's name, editable in place. */}
      <header className="sticky top-0 z-10 flex min-h-14 items-center gap-1 border-b border-rule bg-paper/95 px-2 pt-[env(safe-area-inset-top)] backdrop-blur">
        <Link
          href={backHref}
          aria-label="Voltar"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ChevronLeft className="size-6" />
        </Link>
        <h1 className="sr-only">Editar grupo</h1>
        <label className="flex min-w-0 flex-1 cursor-text items-center gap-2 rounded-xl px-2 py-1.5 transition-colors focus-within:bg-secondary focus-within:ring-3 focus-within:ring-ring/50 hover:bg-secondary">
          <span className="sr-only">Nome do grupo</span>
          <input
            {...register("name")}
            maxLength={60}
            autoComplete="off"
            aria-invalid={formState.errors.name ? true : undefined}
            aria-describedby={formState.errors.name ? "name-error" : undefined}
            className="min-w-0 flex-1 bg-transparent text-lg font-bold text-ink outline-none"
          />
          <Pencil aria-hidden className="size-4 shrink-0 text-pencil" />
        </label>
      </header>
      {formState.errors.name && (
        <p
          id="name-error"
          role="alert"
          className="px-4 pt-3 font-bold text-correction"
        >
          {formState.errors.name.message}
        </p>
      )}
      <section
        aria-label="Prévia do rateio"
        className="sticky top-14 z-[5] border-b border-rule bg-paper px-4 pt-4 pb-4"
      >
        <SplitBar segments={segments} size="tall" />
        <p className="mt-2 text-sm text-pencil">
          {total > 0
            ? `${plural(total, "cota", "cotas")} no total.`
            : "Ninguém no rateio ainda."}
        </p>
      </section>

      <div className="flex items-center gap-3 px-4 pt-5 pb-1">
        <h2 id="split-title" className="shrink-0 text-sm font-bold text-pencil">
          Rateio do grupo
        </h2>
        <span aria-hidden className="h-px flex-1 bg-rule" />
      </div>
      <ul aria-labelledby="split-title" className="divide-y divide-rule">
        {fields.map((field, i) => {
          const p = person(field.userId);
          const current = members[i];
          if (!p || !current) return null;
          const participates = current.role === "participant";
          const shares = participates ? current.shares : 0;
          const dirty = { shouldDirty: true };
          // Zero shares means "só acompanha". The form still sends a role
          // and shares (1 or more), so going to zero flips the role and
          // keeps the last shares; going back up starts again at 1.
          const less = () => {
            if (!participates) return;
            if (current.shares > 1)
              setValue(`members.${i}.shares`, current.shares - 1, dirty);
            else setValue(`members.${i}.role`, "viewer", dirty);
          };
          const more = () => {
            if (participates)
              setValue(`members.${i}.shares`, current.shares + 1, dirty);
            else {
              setValue(`members.${i}.shares`, 1, dirty);
              setValue(`members.${i}.role`, "participant", dirty);
            }
          };
          return (
            <li
              key={field.id}
              className="flex min-h-16 items-center gap-3 px-4 py-2"
            >
              <Avatar
                name={p.name}
                color={p.color}
                emoji={p.emoji}
                viewer={!participates}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-graphite">
                  {p.name}
                  {p.isMe && (
                    <span className="font-normal text-pencil"> (você)</span>
                  )}
                </p>
                {!participates && (
                  <p className="text-sm text-pencil">Só acompanha</p>
                )}
              </div>
              <fieldset className="flex shrink-0 items-center gap-1.5">
                <legend className="sr-only">Cotas de {p.name}</legend>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  aria-label={
                    shares === 1
                      ? `Tirar a cota de ${p.name}: passa a só acompanhar`
                      : `Tirar uma cota de ${p.name}`
                  }
                  disabled={shares === 0}
                  onClick={less}
                >
                  <Minus />
                </Button>
                <output
                  aria-live="polite"
                  aria-label={
                    participates
                      ? `${p.name}: ${plural(shares, "cota", "cotas")}`
                      : `${p.name} só acompanha`
                  }
                  className={cn(
                    "money w-8 text-center text-lg font-bold",
                    participates ? "text-ink" : "text-pencil",
                  )}
                >
                  {shares}
                </output>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  aria-label={`Dar mais uma cota a ${p.name}`}
                  disabled={shares >= 99}
                  onClick={more}
                >
                  <Plus />
                </Button>
              </fieldset>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-rule px-4 py-5">
        <Controller
          control={control}
          name="simplifyDebts"
          render={({ field }) => (
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <label
                  htmlFor="simplifyDebts"
                  className="font-bold text-graphite"
                >
                  Simplificar dívidas
                </label>
                <p id="simplifyDebts-hint" className="text-sm text-pencil">
                  Ligada, o grupo acerta com o menor número de Pix. Desligada,
                  cada um paga direto a quem pagou as despesas.
                </p>
              </div>
              <Switch
                id="simplifyDebts"
                aria-describedby="simplifyDebts-hint"
                checked={field.value}
                onCheckedChange={field.onChange}
                className="mt-1 scale-125"
              />
            </div>
          )}
        />
      </div>

      {formError && (
        <p role="alert" className="px-4 pb-4 font-bold text-correction">
          {formError}
        </p>
      )}

      {children}

      {/* The group actions above take the free space (mt-auto), so the bar must not. */}
      <ActionBar className="mt-0">
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Salvando…" : "Salvar grupo"}
        </Button>
      </ActionBar>
    </form>
  );
}
