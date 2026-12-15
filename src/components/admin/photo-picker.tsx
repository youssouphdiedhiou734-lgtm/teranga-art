"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { IMAGE_ACCEPT, MAX_UPLOAD_BYTES, checkCompressed, checkImage, compressImage } from "@/lib/image-compress";

export type PickedPhoto = { id: string; file: File; preview: string };

export const MAX_PHOTOS = 6;

/** Sélection de photos avec aperçu ; les fichiers sont compressés dès qu'ils sont choisis. */
export function PhotoPicker({ photos, onChange, error }: { photos: PickedPhoto[]; onChange: (p: PickedPhoto[]) => void; error?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Libère les aperçus quand le composant disparaît.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setMessage(null);
    const room = MAX_PHOTOS - photos.length;
    const chosen = Array.from(files).slice(0, room);
    const errors: string[] = [];
    if (files.length > room) errors.push(`${MAX_PHOTOS} photos maximum par produit.`);
    setBusy(true);
    const added: PickedPhoto[] = [];
    for (const f of chosen) {
      const problem = checkImage(f);
      if (problem) {
        errors.push(problem);
        continue;
      }
      const small = await compressImage(f);
      const tooBig = checkCompressed(small, f.name);
      if (tooBig) {
        errors.push(tooBig);
        continue;
      }
      added.push({ id: crypto.randomUUID(), file: small, preview: URL.createObjectURL(small) });
    }
    setBusy(false);
    const next = [...photos, ...added];
    const total = next.reduce((s, p) => s + p.file.size, 0);
    if (total > MAX_UPLOAD_BYTES) {
      added.forEach((p) => URL.revokeObjectURL(p.preview));
      errors.push("Photos trop lourdes au total (4 Mo maximum par envoi) : retirez-en une ou ajoutez-les après la création.");
      setMessage(errors.join(" "));
      return;
    }
    onChange(next);
    if (errors.length) setMessage(errors.join(" "));
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(id: string) {
    const p = photos.find((x) => x.id === id);
    if (p) URL.revokeObjectURL(p.preview);
    onChange(photos.filter((x) => x.id !== id));
  }

  const shown = message ?? error;
  return (
    <div>
      <p className="label">Photos du produit</p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line">
            {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob:) */}
            <img src={p.preview} alt={`Aperçu ${i + 1}`} className="h-full w-full object-cover" />
            <button type="button" onClick={() => remove(p.id)} aria-label={`Retirer la photo ${i + 1}`} className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-accent">
              <X size={14} />
            </button>
            <span className={`absolute inset-x-0 bottom-0 px-1.5 py-0.5 text-center text-[0.65rem] ${i === 0 ? "bg-primary font-bold text-primary-ink" : "bg-black/50 text-white"}`}>
              {i === 0 ? "Principale" : `${Math.max(1, Math.round(p.file.size / 1024))} Ko`}
            </span>
          </li>
        ))}
        {photos.length < MAX_PHOTOS && (
          <li>
            <label className={`flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line p-2 text-center text-xs text-ink-soft transition hover:border-accent hover:text-accent ${busy ? "pointer-events-none opacity-60" : ""}`}>
              {busy ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
              {busy ? "Préparation…" : "Ajouter des photos"}
              <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} multiple className="sr-only" onChange={(e) => add(e.target.files)} disabled={busy} />
            </label>
          </li>
        )}
      </ul>
      <p className={`mt-2 text-xs ${shown ? "font-medium text-accent" : "text-ink-soft"}`} role={shown ? "alert" : undefined}>
        {shown ?? `JPEG, PNG ou WebP, ${MAX_PHOTOS} photos maximum. La première sera la photo principale. Les photos (jusqu'à 20 Mo) sont réduites automatiquement avant l'envoi.`}
      </p>
    </div>
  );
}
