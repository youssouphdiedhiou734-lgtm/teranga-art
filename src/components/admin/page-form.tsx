"use client";

import { savePage, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";
import { TextArea, Toggle } from "@/components/admin/form-controls";
import type { Page } from "@/lib/types";

export function PageForm({ page }: { page?: Page }) {
  const [state, onSubmit, pending] = useFormAction<AdminState>(savePage, null);
  const e = state?.fields ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {page && <input type="hidden" name="id" value={page.id} />}
      <FormAlert state={state} />
      <Field label="Titre" name="title" defaultValue={page?.title} required error={e.title} />
      <Field label="Slug (adresse)" name="slug" defaultValue={page?.slug} placeholder="généré depuis le titre" hint="La page sera visible à l'adresse /p/…" error={e.slug} />
      <Field label="Chapô (résumé)" name="excerpt" defaultValue={page?.excerpt ?? ""} error={e.excerpt} />
      <TextArea
        label="Contenu"
        name="content"
        rows={14}
        defaultValue={page?.content}
        error={e.content}
        hint="Séparez les paragraphes par une ligne vide. « ## Titre » pour un intertitre, « - élément » pour une liste."
      />
      <div className="grid gap-4 rounded-2xl bg-surface-2 p-5 sm:grid-cols-2">
        <Toggle label="Publiée" name="is_published" defaultChecked={page?.is_published ?? true} hint="Visible par les visiteurs" />
        <Toggle label="Lien dans le pied de page" name="show_in_footer" defaultChecked={page?.show_in_footer ?? true} hint="Rubrique « TERANGA ART »" />
      </div>
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="btn btn-accent">
        {page ? "Enregistrer" : "Créer la page"}
      </SubmitButton>
    </form>
  );
}
