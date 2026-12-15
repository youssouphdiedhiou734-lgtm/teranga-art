"use client";

import { useRef } from "react";
import { addProductImage, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";

export function ImageUploadForm({ productId }: { productId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, onSubmit, pending] = useFormAction<AdminState>(async (prev, data) => {
    const res = await addProductImage(prev, data);
    if (res?.ok) formRef.current?.reset();
    return res;
  }, null);
  const e = state?.fields ?? {};

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4" noValidate>
      <input type="hidden" name="product_id" value={productId} />
      <FormAlert state={state} />
      <div>
        <label htmlFor="file" className="label">Envoyer une photo</label>
        <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" className="field file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-primary-ink" />
        <p className={`mt-1.5 text-xs ${e.file ? "font-medium text-accent" : "text-ink-soft"}`}>{e.file ?? "JPEG, PNG ou WebP — 4 Mo maximum. Stockée dans Supabase Storage."}</p>
      </div>
      <p className="text-center text-xs uppercase tracking-widest text-ink-soft">ou</p>
      <Field label="Adresse d'une image Unsplash" name="url" placeholder="https://images.unsplash.com/photo-…" error={e.url} />
      <Field label="Texte alternatif" name="alt" placeholder="Description de la photo (accessibilité)" />
      <SubmitButton pending={pending} pendingLabel="Envoi…" className="btn btn-primary w-full">Ajouter l&apos;image</SubmitButton>
    </form>
  );
}
