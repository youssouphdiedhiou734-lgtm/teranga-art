"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/app/actions/public";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, null);
  return (
    <form action={action} className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Adresse e-mail
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="Votre adresse e-mail"
          className="w-full rounded-full border border-white/25 bg-white/5 px-5 py-3 text-sm text-[#f7f3ea] placeholder:text-[#f7f3ea]/50 focus:border-[#b69a60] focus:outline-none"
        />
        <button className="btn bg-[#b96545] text-white hover:bg-[#a5573a]" disabled={pending}>
          {pending ? "Envoi…" : "S'inscrire"}
        </button>
      </div>
      {state && (
        <p role="status" className={`mt-2 text-sm ${state.ok ? "text-[#d9c5a2]" : "text-[#f3b9a3]"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
