"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/format";
import { THEME_IDS } from "@/lib/themes";

/*
 * Toutes les actions d'administration revérifient le rôle côté serveur (requireRole),
 * puis passent par le client Supabase de l'utilisateur : les politiques RLS s'appliquent en plus.
 * Seule la création de compte éditeur utilise la clé service (serveur uniquement, admin uniquement).
 */

export type AdminState = { ok: boolean; message: string; fields?: Record<string, string> } | null;

const STAFF = ["admin", "editor"] as const;
const ADMIN = ["admin"] as const;

function fail(issues: z.core.$ZodIssue[]): AdminState {
  const fields: Record<string, string> = {};
  for (const i of issues) fields[String(i.path[0])] ??= i.message;
  return { ok: false, message: "Vérifiez les champs signalés.", fields };
}

function dbError(error: { code?: string; message: string }, what: string): AdminState {
  if (error.code === "23505") {
    const field = /reference/.test(error.message) ? "reference" : "slug";
    return { ok: false, message: field === "reference" ? "Cette référence est déjà utilisée." : "Ce slug (adresse) est déjà utilisé.", fields: { [field]: "Déjà utilisé" } };
  }
  if (error.code === "23514") return { ok: false, message: "Valeur refusée par la base (vérifiez prix barré > prix, stock ≥ 0, slug)." };
  console.error(what, error.code, error.message);
  return { ok: false, message: `${what} : opération impossible.` };
}

const bool = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const intField = (label: string) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : Number(String(v).replace(/\s/g, ""))), z.number({ message: `${label} invalide` }).int(`${label} : nombre entier`).min(0, `${label} ≥ 0`));
const optionalInt = z.preprocess((v) => (v === "" || v == null ? null : Number(String(v).replace(/\s/g, ""))), z.number().int().min(0).nullable());
const optionalUuid = z.preprocess((v) => (v === "" || v == null ? null : v), z.string().uuid().nullable());
const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets uniquement");

// ───────────────────────── PRODUITS ─────────────────────────

const productSchema = z
  .object({
    name: z.string().trim().min(2, "Nom trop court").max(160),
    slug: z.string().trim().max(120).optional().default(""),
    reference: z.string().trim().toUpperCase().min(2, "Référence requise").max(40),
    description: z.string().trim().max(5000).default(""),
    price: intField("Prix"),
    compare_at_price: optionalInt,
    stock: intField("Stock"),
    category_id: optionalUuid,
    is_published: bool,
    is_featured: bool,
    is_demo: bool,
  })
  .refine((d) => d.compare_at_price == null || d.compare_at_price > d.price, {
    path: ["compare_at_price"],
    message: "Le prix barré doit être supérieur au prix",
  });

export async function saveProduct(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireRole([...STAFF]);
  const id = String(formData.get("id") ?? "");
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues);
  const d = parsed.data;
  const slug = slugify(d.slug || d.name);
  if (!slugField.safeParse(slug).success) return { ok: false, message: "Slug invalide.", fields: { slug: "Slug invalide" } };

  const supabase = await createClient();
  const row = { ...d, slug, updated_at: new Date().toISOString() };
  if (id) {
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return dbError(error, "Produit");
  } else {
    // Photos jointes à la création : tout est vérifié AVANT de créer le produit.
    const files = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    const link = String(formData.get("photo_url") ?? "").trim();
    const alt = String(formData.get("alt") ?? "").trim().slice(0, 200) || d.name;
    if (files.length > MAX_PHOTOS) return { ok: false, message: `${MAX_PHOTOS} photos maximum par produit.`, fields: { photos: `${MAX_PHOTOS} photos maximum` } };
    for (const f of files) {
      const problem = checkImageFile(f);
      if (problem) return { ok: false, message: problem, fields: { photos: problem } };
    }
    const linkUrl = link ? cleanImageLink(link) : null;
    if (link && !linkUrl) return { ok: false, message: "Adresse d'image refusée : utilisez une image Unsplash (images.unsplash.com).", fields: { photo_url: "Adresse non autorisée" } };

    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) return dbError(error, "Produit");

    let position = 0;
    let failed = 0;
    for (const f of files) {
      const url = await storeImageFile(supabase, data.id, f);
      if (!url) { failed++; continue; }
      const { error: imgError } = await supabase.from("product_images").insert({ product_id: data.id, url, alt, position: position++ });
      if (imgError) failed++;
    }
    if (linkUrl) {
      const { error: imgError } = await supabase.from("product_images").insert({ product_id: data.id, url: linkUrl, alt, position: position++ });
      if (imgError) failed++;
    }
    revalidatePath("/admin/produits");
    revalidatePath("/", "layout");
    redirect(`/admin/produits/${data.id}?cree=1&photos=${position}${failed ? `&echecs=${failed}` : ""}`);
  }
  revalidatePath("/admin/produits");
  revalidatePath("/", "layout");
  return { ok: true, message: "Produit enregistré." };
}

export async function deleteProduct(formData: FormData) {
  await requireRole([...STAFF]);
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  const { data: imgs } = await supabase.from("product_images").select("url").eq("product_id", id);
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (!error) await removeStoredFiles(supabase, (imgs ?? []).map((i) => i.url));
  revalidatePath("/admin/produits");
  revalidatePath("/", "layout");
  redirect(error ? `/admin/produits/${id}?erreur=suppression` : "/admin/produits?supprime=1");
}

export async function toggleProductPublished(formData: FormData) {
  await requireRole([...STAFF]);
  const id = z.string().uuid().parse(formData.get("id"));
  const value = formData.get("value") === "true";
  const supabase = await createClient();
  await supabase.from("products").update({ is_published: value, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/produits");
  revalidatePath("/", "layout");
}

// ───────────────────────── IMAGES ─────────────────────────

const BUCKET = "products";
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_PHOTOS = 6;

/** Vérifie le type et le poids d'une image (le navigateur n'est jamais cru sur parole). */
function checkImageFile(file: File): string | null {
  if (!IMAGE_TYPES[file.type]) return `« ${file.name} » : format non accepté (JPEG, PNG ou WebP).`;
  if (file.size > MAX_IMAGE_BYTES) return `« ${file.name} » : image trop lourde (4 Mo maximum).`;
  return null;
}

/** Envoie une image dans Supabase Storage sous un nom aléatoire ; renvoie son adresse publique ou null. */
async function storeImageFile(supabase: Awaited<ReturnType<typeof createClient>>, productId: string, file: File): Promise<string | null> {
  const path = `${productId}/${randomUUID()}.${IMAGE_TYPES[file.type]}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) {
    console.error("upload", error.message);
    return null;
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** N'accepte que les images Unsplash ou le stockage Supabase ; renvoie l'adresse nettoyée ou null. */
function cleanImageLink(link: string): string | null {
  const ok = /^https:\/\/(images\.unsplash\.com\/photo-[\w-]+|[\w-]+\.supabase\.co\/storage\/v1\/object\/public\/)/.test(link);
  return ok ? link.split("?")[0] : null;
}

async function removeStoredFiles(supabase: Awaited<ReturnType<typeof createClient>>, urls: string[]) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const paths = urls.filter((u) => u.includes(marker)).map((u) => u.split(marker)[1]);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}

export async function addProductImage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireRole([...STAFF]);
  const productId = z.string().uuid().safeParse(formData.get("product_id"));
  if (!productId.success) return { ok: false, message: "Produit invalide." };
  const alt = z.string().trim().max(200).parse(formData.get("alt") ?? "");
  const file = formData.get("file");
  const link = String(formData.get("url") ?? "").trim();
  const supabase = await createClient();

  let url: string;
  if (file instanceof File && file.size > 0) {
    const problem = checkImageFile(file);
    if (problem) return { ok: false, message: problem, fields: { file: problem } };
    const stored = await storeImageFile(supabase, productId.data, file);
    if (!stored) return { ok: false, message: "Envoi de l'image impossible." };
    url = stored;
  } else if (link) {
    const clean = cleanImageLink(link);
    if (!clean) return { ok: false, message: "Adresse refusée : utilisez une image Unsplash (images.unsplash.com) ou envoyez un fichier.", fields: { url: "Adresse non autorisée" } };
    url = clean;
  } else {
    return { ok: false, message: "Choisissez un fichier ou indiquez une adresse d'image." };
  }

  const { count } = await supabase.from("product_images").select("id", { count: "exact", head: true }).eq("product_id", productId.data);
  const { error } = await supabase.from("product_images").insert({ product_id: productId.data, url, alt: alt || null, position: count ?? 0 });
  if (error) return dbError(error, "Image");
  revalidatePath(`/admin/produits/${productId.data}`);
  revalidatePath("/", "layout");
  return { ok: true, message: "Image ajoutée." };
}

export async function deleteProductImage(formData: FormData) {
  await requireRole([...STAFF]);
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  const { data } = await supabase.from("product_images").delete().eq("id", id).select("url,product_id").single();
  if (data) {
    await removeStoredFiles(supabase, [data.url]);
    revalidatePath(`/admin/produits/${data.product_id}`);
  }
  revalidatePath("/", "layout");
}

/** Place l'image en première position (image principale). */
export async function makeImagePrimary(formData: FormData) {
  await requireRole([...STAFF]);
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  const { data: img } = await supabase.from("product_images").select("product_id").eq("id", id).single();
  if (!img) return;
  const { data: all } = await supabase.from("product_images").select("id").eq("product_id", img.product_id).order("position");
  const ordered = [id, ...(all ?? []).map((i) => i.id).filter((x) => x !== id)];
  await Promise.all(ordered.map((imgId, position) => supabase.from("product_images").update({ position }).eq("id", imgId)));
  revalidatePath(`/admin/produits/${img.product_id}`);
  revalidatePath("/", "layout");
}

// ───────────────────────── CATÉGORIES ─────────────────────────

const categorySchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(100),
  slug: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().max(1000).optional().default(""),
  image_url: z.string().trim().max(500).optional().default(""),
  parent_id: optionalUuid,
  position: z.preprocess((v) => (v === "" || v == null ? 0 : Number(v)), z.number().int().min(0).max(999)),
});

export async function saveCategory(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireRole([...STAFF]);
  const id = String(formData.get("id") ?? "");
  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues);
  const d = parsed.data;
  if (id && d.parent_id === id) return { ok: false, message: "Une catégorie ne peut pas être sa propre parente.", fields: { parent_id: "Choix impossible" } };
  if (d.image_url && !/^https:\/\//.test(d.image_url)) return { ok: false, message: "L'image doit être une adresse https.", fields: { image_url: "Adresse https requise" } };
  const row = { name: d.name, slug: slugify(d.slug || d.name), description: d.description || null, image_url: d.image_url ? d.image_url.split("?")[0] : null, parent_id: d.parent_id, position: d.position };

  const supabase = await createClient();
  if (id) {
    // Empêche de placer une catégorie sous l'une de ses propres sous-catégories.
    if (d.parent_id) {
      const { data: parent } = await supabase.from("categories").select("parent_id").eq("id", d.parent_id).single();
      if (parent?.parent_id === id) return { ok: false, message: "Cette parente est une sous-catégorie de la catégorie modifiée.", fields: { parent_id: "Boucle interdite" } };
    }
    const { error } = await supabase.from("categories").update(row).eq("id", id);
    if (error) return dbError(error, "Catégorie");
  } else {
    const { error } = await supabase.from("categories").insert(row);
    if (error) return dbError(error, "Catégorie");
  }
  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Catégorie enregistrée." : "Catégorie créée." };
}

export async function deleteCategory(formData: FormData) {
  await requireRole([...STAFF]);
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  // Les produits et sous-catégories ne sont pas supprimés : leur catégorie devient vide (on delete set null).
  await supabase.from("categories").delete().eq("id", id);
  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
  redirect("/admin/categories?supprime=1");
}

// ───────────────────────── COMMANDES (admin) ─────────────────────────

const STATUSES = ["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"] as const;

export async function updateOrderStatus(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireRole([...ADMIN]);
  const id = z.string().uuid().safeParse(formData.get("id"));
  const status = z.enum(STATUSES).safeParse(formData.get("status"));
  if (!id.success || !status.success) return { ok: false, message: "Statut invalide." };
  const supabase = await createClient();
  const { data: current } = await supabase.from("orders").select("status").eq("id", id.data).single();
  if (!current) return { ok: false, message: "Commande introuvable." };
  if (current.status === "cancelled" && status.data !== "cancelled") return { ok: false, message: "Une commande annulée ne peut pas être réactivée." };

  const { error } = await supabase.from("orders").update({ status: status.data, updated_at: new Date().toISOString() }).eq("id", id.data);
  if (error) return dbError(error, "Commande");

  // Annulation : les articles sont remis en stock (une seule fois).
  if (status.data === "cancelled" && current.status !== "cancelled") {
    const { data: items } = await supabase.from("order_items").select("product_id,quantity").eq("order_id", id.data);
    for (const it of items ?? []) {
      if (!it.product_id) continue;
      const { data: p } = await supabase.from("products").select("stock,sales_count").eq("id", it.product_id).single();
      if (p) await supabase.from("products").update({ stock: p.stock + it.quantity, sales_count: Math.max(0, p.sales_count - it.quantity) }).eq("id", it.product_id);
    }
  }
  revalidatePath("/admin/commandes", "layout");
  revalidatePath("/admin");
  return { ok: true, message: status.data === "cancelled" ? "Commande annulée, articles remis en stock." : "Statut mis à jour." };
}

// ───────────────────────── UTILISATEURS (admin) ─────────────────────────

export async function updateUserRole(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { user } = await requireRole([...ADMIN]);
  const id = z.string().uuid().safeParse(formData.get("id"));
  const role = z.enum(["admin", "editor", "customer"]).safeParse(formData.get("role"));
  if (!id.success || !role.success) return { ok: false, message: "Rôle invalide." };
  if (id.data === user.id && role.data !== "admin") return { ok: false, message: "Vous ne pouvez pas retirer votre propre rôle d'administrateur." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ role: role.data }).eq("id", id.data);
  if (error) return dbError(error, "Rôle");
  revalidatePath("/admin/utilisateurs");
  return { ok: true, message: "Rôle mis à jour." };
}

const editorSchema = z.object({
  full_name: z.string().trim().min(2, "Nom trop court").max(120),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide"),
  password: z.string().min(10, "10 caractères minimum").max(72).regex(/[A-Za-z]/, "Au moins une lettre").regex(/[0-9]/, "Au moins un chiffre"),
});

/** CR4-I1 : création d'un compte éditeur (clé service, serveur uniquement, réservé aux admins). */
export async function createEditor(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireRole([...ADMIN]);
  const parsed = editorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues);
  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { ok: false, message: "Clé serveur SUPABASE_SERVICE_ROLE_KEY absente : création impossible." };
  }
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.full_name },
  });
  if (error) {
    if (error.code === "email_exists" || /already/i.test(error.message)) return { ok: false, message: "Un compte existe déjà avec cette adresse : changez son rôle dans la liste.", fields: { email: "Déjà utilisée" } };
    if (error.code === "weak_password") return { ok: false, message: "Mot de passe trop faible.", fields: { password: "Trop faible" } };
    console.error("createEditor", error.code, error.message);
    return { ok: false, message: "Création du compte impossible." };
  }
  const { error: roleError } = await admin.from("profiles").update({ role: "editor" }).eq("id", data.user.id);
  if (roleError) return { ok: false, message: "Compte créé, mais le rôle éditeur n'a pas pu être attribué." };
  revalidatePath("/admin/utilisateurs");
  return { ok: true, message: `Compte éditeur créé pour ${parsed.data.email}. Communiquez-lui son mot de passe par un canal sûr.` };
}

// ───────────────────────── PAGES (CMS) ─────────────────────────

const pageSchema = z.object({
  title: z.string().trim().min(2, "Titre trop court").max(160),
  slug: z.string().trim().max(120).optional().default(""),
  excerpt: z.string().trim().max(300).optional().default(""),
  content: z.string().trim().max(50000).default(""),
  is_published: bool,
  show_in_footer: bool,
});

export async function savePage(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const { user } = await requireRole([...STAFF]);
  const id = String(formData.get("id") ?? "");
  const parsed = pageSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues);
  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  const row = { ...d, slug, excerpt: d.excerpt || null, updated_at: new Date().toISOString() };
  const supabase = await createClient();
  if (id) {
    const { error } = await supabase.from("pages").update(row).eq("id", id);
    if (error) return dbError(error, "Page");
  } else {
    const { data, error } = await supabase.from("pages").insert({ ...row, author_id: user.id }).select("id").single();
    if (error) return dbError(error, "Page");
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
    redirect(`/admin/pages/${data.id}?cree=1`);
  }
  revalidatePath("/admin/pages");
  revalidatePath("/", "layout");
  return { ok: true, message: "Page enregistrée." };
}

export async function deletePage(formData: FormData) {
  await requireRole([...STAFF]);
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("pages").delete().eq("id", id);
  revalidatePath("/admin/pages");
  revalidatePath("/", "layout");
  redirect("/admin/pages?supprime=1");
}

// ───────────────────────── APPARENCE / EXTENSIONS / RÉGLAGES (admin) ─────────────────────────

async function setSetting(key: string, value: unknown) {
  const supabase = await createClient();
  return supabase.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
}

/** CR4-I2 : changement du thème actif du site. */
export async function setTheme(formData: FormData) {
  await requireRole([...ADMIN]);
  const theme = String(formData.get("theme"));
  if (!THEME_IDS.includes(theme)) return;
  await setSetting("theme", { active: theme });
  revalidatePath("/", "layout");
}

/** CR4-I4 : installer / activer / désactiver / désinstaller une extension. */
export async function setExtension(formData: FormData) {
  await requireRole([...ADMIN]);
  const slug = z.string().regex(/^[a-z0-9-]+$/).parse(formData.get("slug"));
  const op = z.enum(["install", "activate", "deactivate", "uninstall"]).parse(formData.get("op"));
  const patch =
    op === "install"
      ? { is_installed: true, is_active: true, installed_at: new Date().toISOString() }
      : op === "activate"
        ? { is_active: true }
        : op === "deactivate"
          ? { is_active: false }
          : { is_installed: false, is_active: false, installed_at: null };
  const supabase = await createClient();
  await supabase.from("extensions").update(patch).eq("slug", slug);
  revalidatePath("/admin/extensions");
  revalidatePath("/", "layout");
}

const settingsSchema = z.object({
  announcement_text: z.string().trim().max(200),
  announcement_enabled: bool,
  home_fee: intField("Frais de livraison"),
  free_from: intField("Seuil de gratuité"),
  pickup_address: z.string().trim().min(3, "Adresse requise").max(200),
  contact_email: z.string().trim().email("E-mail invalide").max(254),
  contact_phone: z.string().trim().max(40),
  contact_address: z.string().trim().max(200),
  whatsapp: z.string().trim().regex(/^\d{8,15}$/, "Chiffres uniquement, indicatif compris (ex. 221771234567)").or(z.literal("")),
});

export async function saveSettings(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireRole([...ADMIN]);
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(parsed.error.issues);
  const d = parsed.data;
  const results = await Promise.all([
    setSetting("announcement", { text: d.announcement_text, enabled: d.announcement_enabled }),
    setSetting("shipping", { home_fee: d.home_fee, free_from: d.free_from, pickup_address: d.pickup_address }),
    setSetting("contact", { email: d.contact_email, phone: d.contact_phone, address: d.contact_address, whatsapp: d.whatsapp }),
  ]);
  const err = results.find((r) => r.error)?.error;
  if (err) return dbError(err, "Réglages");
  revalidatePath("/", "layout");
  return { ok: true, message: "Réglages enregistrés." };
}

export async function markMessageRead(formData: FormData) {
  await requireRole([...ADMIN]);
  const id = z.string().uuid().parse(formData.get("id"));
  const supabase = await createClient();
  await supabase.from("contact_messages").update({ is_read: true }).eq("id", id);
  revalidatePath("/admin");
}
