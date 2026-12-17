"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useTransition } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { saveSplit } from "@/app/actions";
import { Avatar } from "@/components/avatar";
import { ActionBar } from "@/components/layout-parts";
import { SplitBar } from "@/components/split-bar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { PersonColor } from "@/lib/format";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const schema = z.object({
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
 * The group's split: each member explicitly either participates (with an
 * integer number of shares) or only views. The split bar updates live.
 */
export function SplitForm({
  groupId,
  people,
  initial,
  children,
}: {
  groupId: string;
  people: Person[];
  initial: Values;
  /** Extra content before the save button (the invite). */
  children?: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { control, handleSubmit, setValue, formState } = useForm<Values>({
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
      const result = await saveSplit(groupId, values);
      if (result.ok) {
        toast.success("Rateio salvo");
        router.replace(`/groups/${groupId}/balances`);
      } else {
        toast.error(result.message ?? "Não deu para salvar o rateio.");
      }
    }),
  );

  return (
    <form onSubmit={save} className="flex flex-1 flex-col" noValidate>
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

      <ul aria-label="Membros do grupo" className="divide-y divide-rule">
        {fields.map((field, i) => {
          const p = person(field.userId);
          const current = members[i];
          if (!p || !current) return null;
          const participates = current.role === "participant";
          return (
            <li key={field.id} className="px-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar
                  name={p.name}
                  color={p.color}
                  emoji={p.emoji}
                  viewer={!participates}
                />
                <p className="min-w-0 flex-1 font-bold text-graphite">
                  {p.name}
                  {p.isMe && (
                    <span className="font-normal text-pencil"> (você)</span>
                  )}
                </p>
              </div>

              {/* The shares belong to "Participa do rateio": when it is chosen,
                  the shares stepper lives inside that same option. */}
              <Controller
                control={control}
                name={`members.${i}.role`}
                render={({ field: roleField }) => (
                  <fieldset className="mt-3">
                    <legend className="sr-only">Papel de {p.name}</legend>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                      <div
                        className={cn(
                          "flex flex-col rounded-lg",
                          participates &&
                            "bg-paper shadow-[0_0_0_1px_var(--rule)]",
                        )}
                      >
                        <label
                          className={cn(
                            "flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-[0.95rem]",
                            participates ? "font-bold text-ink" : "text-pencil",
                            "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                          )}
                        >
                          <input
                            type="radio"
                            className="sr-only"
                            name={roleField.name}
                            value="participant"
                            checked={roleField.value === "participant"}
                            onChange={() => roleField.onChange("participant")}
                          />
                          Participa do rateio
                        </label>
                        {/* Always rendered, only hidden for viewers, so the
                            block keeps its size when the role changes. */}
                        <fieldset
                          aria-hidden={!participates}
                          disabled={!participates}
                          className={cn(
                            "flex items-center justify-center gap-1.5 px-1.5 pb-2",
                            !participates && "invisible",
                          )}
                        >
                          <legend className="sr-only">Cotas de {p.name}</legend>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            className="rounded-full"
                            aria-label={`Tirar uma cota de ${p.name}`}
                            disabled={current.shares <= 1}
                            onClick={() =>
                              setValue(
                                `members.${i}.shares`,
                                current.shares - 1,
                                { shouldDirty: true },
                              )
                            }
                          >
                            <Minus />
                          </Button>
                          <output
                            aria-live="polite"
                            className="min-w-16 text-center leading-tight"
                          >
                            <span className="money text-lg font-bold text-ink">
                              {current.shares}
                            </span>{" "}
                            <span className="text-sm text-pencil">
                              {current.shares === 1 ? "cota" : "cotas"}
                            </span>
                          </output>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            className="rounded-full"
                            aria-label={`Dar mais uma cota a ${p.name}`}
                            disabled={current.shares >= 99}
                            onClick={() =>
                              setValue(
                                `members.${i}.shares`,
                                current.shares + 1,
                                { shouldDirty: true },
                              )
                            }
                          >
                            <Plus />
                          </Button>
                        </fieldset>
                      </div>
                      <label
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-[0.95rem] text-pencil",
                          "has-checked:bg-paper has-checked:font-bold has-checked:text-ink has-checked:shadow-[0_0_0_1px_var(--rule)]",
                          "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                        )}
                      >
                        <input
                          type="radio"
                          className="sr-only"
                          name={roleField.name}
                          value="viewer"
                          checked={roleField.value === "viewer"}
                          onChange={() => roleField.onChange("viewer")}
                        />
                        Só acompanha
                      </label>
                    </div>
                  </fieldset>
                )}
              />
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
          {pending ? "Salvando…" : "Salvar rateio"}
        </Button>
      </ActionBar>
    </form>
  );
}
