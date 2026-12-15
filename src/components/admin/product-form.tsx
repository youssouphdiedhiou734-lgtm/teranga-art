"use client";

import { useState } from "react";
import { saveProduct, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";
import { Select, TextArea, Toggle } from "@/components/admin/form-controls";
import { PhotoPicker, type PickedPhoto } from "@/components/admin/photo-picker";
import type { Category, Product } from "@/lib/types";

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  // À la création, les photos choisies (déjà compressées) sont jointes à l'envoi du formulaire.
  const [state, onSubmit, pending] = useFormAction<AdminState>(saveProduct, null, (data) => {
    data.delete("photos");
    photos.forEach((p) => data.append("photos", p.file));
    return data;
  });
  const e = state?.fields ?? {};
  const parents = categories.filter((c) => !c.parent_id);

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      <FormAlert state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom du produit" name="name" defaultValue={product?.name} required error={e.name} className="sm:col-span-2" />
        <Field label="Référence" name="reference" defaultValue={product?.reference} required placeholder="TA-SAC-010" error={e.reference} />
        <Field label="Slug (adresse)" name="slug" defaultValue={product?.slug} placeholder="généré depuis le nom" hint="/produit/…  — laissez vide pour le générer." error={e.slug} />
      </div>

      <TextArea label="Description" name="description" defaultValue={product?.description} rows={6} error={e.description} hint="Un paragraphe par ligne." />

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Prix (FCFA)" name="price" type="number" min={0} step={500} inputMode="numeric" defaultValue={product?.price} required error={e.price} />
        <Field label="Prix barré (FCFA)" name="compare_at_price" type="number" min={0} step={500} inputMode="numeric" defaultValue={product?.compare_at_price ?? ""} hint="Facultatif : crée une promotion." error={e.compare_at_price} />
        <Field label="Stock" name="stock" type="number" min={0} step={1} inputMode="numeric" defaultValue={product?.stock ?? 0} required error={e.stock} />
      </div>

      <Select label="Catégorie" name="category_id" defaultValue={product?.category_id ?? ""} error={e.category_id}>
        <option value="">— Sans catégorie —</option>
        {parents.map((p) => (
          <optgroup key={p.id} label={p.name}>
            <option value={p.id}>{p.name} (général)</option>
            {categories
              .filter((c) => c.parent_id === p.id)
              .map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
          </optgroup>
        ))}
      </Select>

      {!product && (
        <fieldset className="space-y-4 rounded-2xl p-5 ring-1 ring-line">
          <legend className="px-1 font-display text-xl">Photos</legend>
          <PhotoPicker photos={photos} onChange={setPhotos} error={e.photos} />
          <Field label="Ou adresse d'une image Unsplash" name="photo_url" placeholder="https://images.unsplash.com/photo-…" hint="Facultatif. Ajoutée après les photos envoyées." error={e.photo_url} />
          <Field label="Texte alternatif des photos" name="alt" placeholder="Ex. : sac en cuir tressé, vue de face" hint="Décrit la photo pour l'accessibilité ; par défaut, le nom du produit." />
        </fieldset>
      )}

      <div className="grid gap-4 rounded-2xl bg-surface-2 p-5 sm:grid-cols-3">
        <Toggle label="Publié" name="is_published" defaultChecked={product?.is_published ?? true} hint="Visible dans la boutique" />
        <Toggle label="En vedette" name="is_featured" defaultChecked={product?.is_featured} hint="« Les incontournables »" />
        <Toggle label="Démonstration" name="is_demo" defaultChecked={product?.is_demo ?? false} hint="Affiche la mention « données fictives »" />
      </div>

      <SubmitButton pending={pending} pendingLabel={photos.length ? "Création et envoi des photos…" : "Enregistrement…"} className="btn btn-accent">
        {product ? "Enregistrer les modifications" : photos.length ? `Créer le produit avec ${photos.length} photo${photos.length > 1 ? "s" : ""}` : "Créer le produit"}
      </SubmitButton>
    </form>
  );
}
