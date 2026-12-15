"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * Comme useActionState, mais sans la réinitialisation automatique du formulaire
 * de React 19 : en cas d'erreur, les champs saisis restent remplis.
 */
export function useFormAction<S>(
  fn: (prev: Awaited<S>, data: FormData) => S | Promise<S>,
  initial: Awaited<S>,
  /** Permet de modifier les données avant l'envoi (ex. remplacer des fichiers par leur version compressée). */
  transform?: (data: FormData) => FormData,
) {
  const [state, action, pending] = useActionState(fn, initial);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    let data = new FormData(e.currentTarget);
    if (transform) data = transform(data);
    startTransition(() => action(data));
  }
  return [state, onSubmit, pending] as const;
}
