"use client";

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** Poids maximal d'une photo une fois réduite (contrôlé aussi côté serveur). */
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
/** Poids maximal accepté au choix du fichier, avant réduction (photos de téléphone). */
export const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
/** Limite totale d'un envoi (les fonctions Vercel refusent les requêtes de plus de 4,5 Mo). */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/**
 * Réduit une photo dans le navigateur avant l'envoi : 1600 px maximum, format WebP.
 * Une photo de téléphone de 4 Mo passe ainsi à quelques centaines de Ko.
 * En cas d'échec (format non décodable), le fichier d'origine est renvoyé tel quel.
 */
export async function compressImage(file: File, maxSide = 1600, quality = 0.85): Promise<File> {
  if (!IMAGE_TYPES.includes(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], name, { type: "image/webp" });
  } catch {
    return file;
  }
}

/** Vérifie un fichier choisi, avant réduction ; renvoie un message d'erreur ou null. */
export function checkImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return `« ${file.name} » : format non accepté (JPEG, PNG ou WebP).`;
  if (file.size > MAX_SOURCE_BYTES) return `« ${file.name} » : fichier trop lourd (20 Mo maximum).`;
  return null;
}

/** Vérifie une photo après réduction ; renvoie un message d'erreur ou null. */
export function checkCompressed(file: File, originalName: string): string | null {
  if (file.size > MAX_IMAGE_BYTES) return `« ${originalName} » : encore trop lourde après réduction (4 Mo maximum).`;
  return null;
}
