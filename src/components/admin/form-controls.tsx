"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

export function TextArea({ label, name, error, hint, rows = 5, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; error?: string; hint?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
        {props.required && <span className="text-accent"> *</span>}
      </label>
      <textarea id={name} name={name} rows={rows} aria-invalid={error ? true : undefined} className={`field ${error ? "!border-accent" : ""}`} {...props} />
      {error ? <p className="mt-1.5 text-xs font-medium text-accent">{error}</p> : hint ? <p className="mt-1.5 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

export function Select({ label, name, error, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; name: string; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <select id={name} name={name} aria-invalid={error ? true : undefined} className={`field ${error ? "!border-accent" : ""}`} {...props}>
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-accent">{error}</p>}
    </div>
  );
}

export function Toggle({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-[var(--accent)]" />
      <span>
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className="block text-xs text-ink-soft">{hint}</span>}
      </span>
    </label>
  );
}

/** Bouton d'action destructive : demande confirmation avant l'envoi du formulaire. */
export function ConfirmButton({ children, message, className = "btn btn-outline !text-accent" }: { children: React.ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

/** Petit bouton d'action immédiate (formulaire sans état). */
export function ActionButton({ children, className = "btn btn-outline !px-4 !py-2 text-xs" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}
