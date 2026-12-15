"use client";

import { useRef } from "react";
import { createEditor, updateOrderStatus, updateUserRole, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";
import { ORDER_STATUS_LABEL } from "@/lib/format";
import type { OrderStatus, Role } from "@/lib/types";

export function OrderStatusForm({ id, status }: { id: string; status: OrderStatus }) {
  const [state, onSubmit, pending] = useFormAction<AdminState>(updateOrderStatus, null);
  return (
    <form
      onSubmit={(e) => {
        const next = new FormData(e.currentTarget).get("status");
        if (next === "cancelled" && status !== "cancelled" && !window.confirm("Annuler la commande ? Les articles seront remis en stock.")) {
          e.preventDefault();
          return;
        }
        onSubmit(e);
      }}
      className="space-y-3"
    >
      <input type="hidden" name="id" value={id} />
      <label htmlFor="status" className="label">Statut de la commande</label>
      <div className="flex flex-wrap gap-3">
        <select id="status" name="status" defaultValue={status} disabled={status === "cancelled"} className="field !w-auto flex-1">
          {(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
          ))}
        </select>
        <SubmitButton pending={pending} pendingLabel="…" className="btn btn-primary">Mettre à jour</SubmitButton>
      </div>
      <FormAlert state={state} />
    </form>
  );
}

const ROLE_LABEL: Record<Role, string> = { admin: "Administrateur", editor: "Éditeur", customer: "Client" };

export function RoleForm({ id, role, self }: { id: string; role: Role; self: boolean }) {
  const [state, onSubmit, pending] = useFormAction<AdminState>(updateUserRole, null);
  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center justify-end gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="role" defaultValue={role} disabled={self} aria-label="Rôle" className="field !w-auto !py-1.5 text-sm">
        {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
          <option key={r} value={r}>{ROLE_LABEL[r]}</option>
        ))}
      </select>
      {!self && <SubmitButton pending={pending} pendingLabel="…" className="btn btn-outline !px-3 !py-1.5 text-xs">Appliquer</SubmitButton>}
      {state && <span role="status" className={`w-full text-right text-xs ${state.ok ? "text-primary" : "text-accent"}`}>{state.message}</span>}
    </form>
  );
}

export function EditorForm() {
  const ref = useRef<HTMLFormElement>(null);
  const [state, onSubmit, pending] = useFormAction<AdminState>(async (prev, data) => {
    const res = await createEditor(prev, data);
    if (res?.ok) ref.current?.reset(); // ne laisse pas le mot de passe affiché
    return res;
  }, null);
  const e = state?.fields ?? {};
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4" noValidate>
      <FormAlert state={state} />
      <Field label="Nom complet" name="full_name" required error={e.full_name} />
      <Field label="Adresse e-mail" name="email" type="email" required autoComplete="off" error={e.email} />
      <Field label="Mot de passe provisoire" name="password" type="text" required autoComplete="new-password" hint="10 caractères minimum, lettres et chiffres. À transmettre par un canal sûr." error={e.password} />
      <SubmitButton pending={pending} pendingLabel="Création…" className="btn btn-accent w-full">Créer le compte éditeur</SubmitButton>
    </form>
  );
}
