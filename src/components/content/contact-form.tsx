"use client";

import { useRef } from "react";
import { sendContactMessage, type FormState } from "@/app/actions/public";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";

export function ContactForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [state, onSubmit, pending] = useFormAction<FormState>(async (prev, data) => {
    const res = await sendContactMessage(prev, data);
    if (res?.ok) ref.current?.reset();
    return res;
  }, null);
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom complet" name="name" autoComplete="name" required />
        <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required />
      </div>
      <Field label="Objet" name="subject" placeholder="Ex. : question sur la commande TA-…" />
      <div>
        <label htmlFor="message" className="label">Message<span className="text-accent"> *</span></label>
        <textarea id="message" name="message" rows={6} required minLength={10} maxLength={5000} className="field" />
      </div>
      <SubmitButton pending={pending} pendingLabel="Envoi…" className="btn btn-accent">Envoyer le message</SubmitButton>
      <p className="text-xs text-ink-soft">Vos informations servent uniquement à vous répondre.</p>
    </form>
  );
}
