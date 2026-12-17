"use client";

import { type FormEvent, startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions";

/**
 * useActionState, submitted through onSubmit. That way React does not reset
 * the form when validation fails, and nobody loses what they typed.
 */
export function useFormAction(
  action: (state: FormState, form: FormData) => Promise<FormState>,
) {
  const [state, dispatch, pending] = useActionState(action, {});
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, onSubmit, pending, errors: state.errors ?? {} };
}
