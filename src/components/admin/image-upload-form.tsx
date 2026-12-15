"use client";

import { useRef, useState } from "react";
import { addProductImage, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";
import { IMAGE_ACCEPT, checkCompressed, checkImage, compressImage } from "@/lib/image-compress";

export function ImageUploadForm({ productId }: { productId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [state, onSubmit, pending] = useFormAction<AdminState>(
    async (prev, data) => {
      const res = await addProductImage(prev, data);
      if (res?.ok) {
        formRef.current?.reset();
        setFile(null);
      }
      return res;
    },
    null,
    (data) => {
      // Remplace le fichier choisi par sa version réduite.
      data.delete("file");
      if (file) data.append("file", file);
      return data;
    },
  );
  const e = state?.fields ?? {};

  async function choose(f: File | undefined) {
    setLocalError(null);
    setFile(null);
    if (!f) return;
    const problem = checkImage(f);
    if (problem) {
      setLocalError(problem);
      return;
    }
    setPreparing(true);
    const small = await compressImage(f);
    setPreparing(false);
    const tooBig = checkCompressed(small, f.name);
    if (tooBig) {
      setLocalError(tooBig);
      return;
    }
    setFile(small);
  }

  const fileMessage = localError ?? e.file;
  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-4" noValidate>
      <input type="hidden" name="product_id" value={productId} />
      <FormAlert state={state} />
      <div>
        <label htmlFor="file" className="label">Envoyer une photo</label>
        <input id="file" name="file" type="file" accept={IMAGE_ACCEPT} onChange={(ev) => choose(ev.target.files?.[0])} className="field file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-primary-ink" />
        <p className={`mt-1.5 text-xs ${fileMessage ? "font-medium text-accent" : "text-ink-soft"}`}>
          {fileMessage ?? (preparing ? "Préparation de la photo…" : file ? `Prête : ${Math.max(1, Math.round(file.size / 1024))} Ko après réduction.` : "JPEG, PNG ou WebP (jusqu'à 20 Mo), réduite automatiquement. Stockée dans Supabase Storage.")}
        </p>
      </div>
      <p className="text-center text-xs uppercase tracking-widest text-ink-soft">ou</p>
      <Field label="Adresse d'une image Unsplash" name="url" placeholder="https://images.unsplash.com/photo-…" error={e.url} />
      <Field label="Texte alternatif" name="alt" placeholder="Description de la photo (accessibilité)" />
      <SubmitButton pending={pending || preparing} pendingLabel={preparing ? "Préparation…" : "Envoi…"} className="btn btn-primary w-full">Ajouter l&apos;image</SubmitButton>
    </form>
  );
}
