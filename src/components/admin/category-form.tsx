"use client";

import { useRef } from "react";
import { saveCategory, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";
import { Select, TextArea } from "@/components/admin/form-controls";
import type { Category } from "@/lib/types";

export function CategoryForm({ category, categories }: { category?: Category; categories: Category[] }) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, onSubmit, pending] = useFormAction<AdminState>(async (prev, data) => {
    const res = await saveCategory(prev, data);
    if (res?.ok && !category) ref.current?.reset();
    return res;
  }, null);
  const e = state?.fields ?? {};
  const parents = categories.filter((c) => !c.parent_id && c.id !== category?.id);

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-5" noValidate>
      {category && <input type="hidden" name="id" value={category.id} />}
      <FormAlert state={state} />
      <Field label="Nom" name="name" defaultValue={category?.name} required error={e.name} />
      <div className="grid gap-5 sm:grid-cols-[1fr_120px]">
        <Field label="Slug (adresse)" name="slug" defaultValue={category?.slug} placeholder="généré depuis le nom" error={e.slug} />
        <Field label="Ordre" name="position" type="number" min={0} defaultValue={category?.position ?? 0} error={e.position} />
      </div>
      <Select label="Catégorie parente" name="parent_id" defaultValue={category?.parent_id ?? ""} error={e.parent_id}>
        <option value="">— Aucune (catégorie principale) —</option>
        {parents.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </Select>
      <TextArea label="Description" name="description" rows={3} defaultValue={category?.description ?? ""} error={e.description} />
      <Field label="Image (adresse https)" name="image_url" defaultValue={category?.image_url ?? ""} placeholder="https://images.unsplash.com/photo-…" error={e.image_url} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="btn btn-accent">
        {category ? "Enregistrer" : "Créer la catégorie"}
      </SubmitButton>
    </form>
  );
}
