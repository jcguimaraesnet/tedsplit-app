"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { toast } from "sonner";
import type { FormState } from "@/app/actions";
import {
  a11yProps,
  Field,
  MoneyInput,
  type PersonOption,
  PersonPicker,
} from "@/components/fields";
import { ActionBar } from "@/components/layout-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormAction } from "@/components/use-form-action";

/**
 * Add or edit an expense. The split is not chosen here: it follows the group's
 * split. "Pago por" starts with whoever is adding it, if they are a participant;
 * otherwise it starts empty and picking someone is required.
 */
export function ExpenseForm({
  action,
  participants,
  initial,
  submitLabel,
  successNotice,
  returnTo,
  footer,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  participants: PersonOption[];
  initial: {
    description?: string;
    amount?: string;
    date: string;
    paidBy?: string;
  };
  submitLabel: string;
  successNotice: string;
  returnTo: string;
  footer?: ReactNode;
}) {
  const router = useRouter();
  const { state, onSubmit, pending, errors } = useFormAction(action);

  useEffect(() => {
    if (state.ok) {
      toast.success(successNotice);
      router.replace(returnTo);
    }
  }, [state.ok, successNotice, router, returnTo]);

  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col" noValidate>
      <div className="flex flex-col gap-6 px-4 py-6">
        <Field id="amount" label="Valor" error={errors.amount}>
          <MoneyInput
            id="amount"
            name="amount"
            defaultValue={initial.amount}
            error={errors.amount}
            autoFocus={!initial.description}
          />
        </Field>

        <Field id="description" label="Descrição" error={errors.description}>
          <Input
            {...a11yProps("description", errors.description)}
            name="description"
            defaultValue={initial.description}
            placeholder="Ex.: Mercado da ceia"
            maxLength={80}
            autoComplete="off"
          />
        </Field>

        <Field id="date" label="Data" error={errors.date}>
          <Input
            {...a11yProps("date", errors.date)}
            name="date"
            type="date"
            defaultValue={initial.date}
          />
        </Field>

        <PersonPicker
          name="paidBy"
          legend="Pago por"
          options={participants}
          initialValue={initial.paidBy}
          error={errors.paidBy}
        />

        {state.message && (
          <p role="alert" className="font-bold text-correction">
            {state.message}
          </p>
        )}
        {footer}
      </div>

      <ActionBar>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Salvando…" : submitLabel}
        </Button>
      </ActionBar>
    </form>
  );
}
