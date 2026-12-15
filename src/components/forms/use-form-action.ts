"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * Comme useActionState, mais sans la réinitialisation automatique du formulaire
 * de React 19 : en cas d'erreur, les champs saisis restent remplis.
 */
export function useFormAction<S>(fn: (prev: Awaited<S>, data: FormData) => S | Promise<S>, initial: Awaited<S>) {
  const [state, action, pending] = useActionState(fn, initial);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }
  return [state, onSubmit, pending] as const;
}
