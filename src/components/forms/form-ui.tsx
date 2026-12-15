"use client";

import { useFormStatus } from "react-dom";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";

export function SubmitButton({ children, pendingLabel, pending: forced, className = "btn btn-accent w-full" }: { children: React.ReactNode; pendingLabel: string; pending?: boolean; className?: string }) {
  const status = useFormStatus();
  const pending = forced ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending && <Loader2 size={16} className="animate-spin" />}
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormAlert({ state }: { state: { ok: boolean; message: string } | null }) {
  if (!state?.message) return null;
  const Icon = state.ok ? CheckCircle2 : AlertCircle;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`flex gap-2.5 rounded-xl px-4 py-3 text-sm ${
        state.ok ? "bg-primary/10 text-ink ring-1 ring-primary/30" : "bg-accent/10 text-ink ring-1 ring-accent/40"
      }`}
    >
      <Icon size={18} className={`mt-px shrink-0 ${state.ok ? "text-primary" : "text-accent"}`} />
      {state.message}
    </p>
  );
}

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; hint?: string };

export function Field({ label, name, error, hint, className, ...props }: FieldProps) {
  const id = props.id ?? name;
  const describedBy = error ? `${id}-erreur` : hint ? `${id}-aide` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {props.required && <span className="text-accent"> *</span>}
      </label>
      <input id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={`field ${error ? "!border-accent" : ""}`} {...props} />
      {error ? (
        <p id={`${id}-erreur`} className="mt-1.5 text-xs font-medium text-accent">{error}</p>
      ) : hint ? (
        <p id={`${id}-aide`} className="mt-1.5 text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

export function PasswordField(props: Omit<FieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  const id = props.id ?? props.name;
  return (
    <div className={`relative ${props.className ?? ""}`}>
      <Field {...props} className="" type={visible ? "text" : "password"} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        aria-controls={id}
        className="absolute right-2 top-[1.85rem] grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:text-ink"
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
