"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import type { FormState } from "@/app/actions";
import { CopyPixKey } from "@/components/copy-buttons";
import {
  Field,
  MoneyInput,
  type PersonOption,
  PersonPicker,
} from "@/components/fields";
import { ActionBar } from "@/components/layout-parts";
import { Button } from "@/components/ui/button";
import { useFormAction } from "@/components/use-form-action";
import { firstName } from "@/lib/format";

export function PaymentForm({
  action,
  payers,
  payees,
  pixKeys,
  initial,
  returnTo,
  submitLabel = "Registrar pagamento",
  successNotice = "Pagamento registrado",
  footer,
  notifyPayeeFor,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  payers: PersonOption[];
  payees: PersonOption[];
  pixKeys: Record<string, string>;
  initial: { paidBy?: string; paidTo?: string; amount?: string };
  returnTo: string;
  submitLabel?: string;
  successNotice?: string;
  /** Below the fields, like the delete button when editing. */
  footer?: ReactNode;
  /**
   * When recording, offers to notify who received, checked by default. Holds
   * the current person's id: nobody is notified of their own payment.
   */
  notifyPayeeFor?: string;
}) {
  const router = useRouter();
  const { state, onSubmit, pending, errors } = useFormAction(action);
  const [payee, setPayee] = useState(initial.paidTo);

  useEffect(() => {
    if (state.ok) {
      toast.success(successNotice);
      router.replace(returnTo);
    }
  }, [state.ok, successNotice, router, returnTo]);

  const payeeOption = payees.find((p) => p.userId === payee);
  const payeeKey = payeeOption ? pixKeys[payeeOption.userId] : undefined;

  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col" noValidate>
      <div className="flex flex-col gap-6 px-4 py-6">
        <p className="text-graphite">
          O app não transfere dinheiro. Pague pelo Pix no seu banco e registre
          aqui para atualizar os saldos de todo mundo.
        </p>

        <PersonPicker
          name="paidBy"
          legend="Pago por"
          options={payers}
          initialValue={initial.paidBy}
          error={errors.paidBy}
        />

        <PersonPicker
          name="paidTo"
          legend="Recebido por"
          options={payees}
          initialValue={initial.paidTo}
          error={errors.paidTo}
          onChange={setPayee}
        />

        <Field id="amount" label="Valor" error={errors.amount}>
          <MoneyInput
            id="amount"
            name="amount"
            defaultValue={initial.amount}
            error={errors.amount}
          />
        </Field>

        {payeeOption && payeeKey && (
          <div className="flex flex-col gap-2 rounded-lg bg-muted px-3 py-3">
            <p className="text-sm text-graphite">
              Chave Pix de {payeeOption.name}:{" "}
              <span className="font-bold break-all">{payeeKey}</span>
            </p>
            <CopyPixKey name={payeeOption.name} pixKey={payeeKey} />
          </div>
        )}

        {notifyPayeeFor && payee !== notifyPayeeFor && (
          <label className="-my-2 flex min-h-11 cursor-pointer items-center gap-3 text-graphite">
            <input
              type="checkbox"
              name="notifyPayee"
              defaultChecked
              className="size-5 shrink-0 accent-[var(--ink)]"
            />
            {payeeOption
              ? `Avisar ${firstName(payeeOption.name)} no celular`
              : "Avisar quem recebeu no celular"}
          </label>
        )}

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
