"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { safeRedirect } from "@/lib/safe-redirect";

export type AuthState = { ok: boolean; message: string; fields?: Record<string, string> } | null;

const email = z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254);
const password = z
  .string()
  .min(8, "8 caractères minimum")
  .max(72, "72 caractères maximum")
  .regex(/[A-Za-z]/, "Au moins une lettre")
  .regex(/[0-9]/, "Au moins un chiffre");

function fieldErrors(issues: z.core.$ZodIssue[]) {
  const fields: Record<string, string> = {};
  for (const i of issues) fields[String(i.path[0])] ??= i.message;
  return fields;
}

/** URL publique du site, pour les liens envoyés par e-mail (validés par la liste blanche Supabase). */
async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z
    .object({ email, password: z.string().min(1, "Mot de passe requis").max(72) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", fields: fieldErrors(parsed.error.issues) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed")
      return { ok: false, message: "Adresse e-mail non confirmée : cliquez sur le lien reçu par e-mail." };
    if (error.status === 429) return { ok: false, message: "Trop de tentatives. Patientez quelques minutes." };
    return { ok: false, message: "E-mail ou mot de passe incorrect." };
  }
  revalidatePath("/", "layout");
  redirect(safeRedirect(formData.get("redirect")));
}

const signUpSchema = z
  .object({
    full_name: z.string().trim().min(2, "Indiquez votre nom complet").max(120),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 .-]{7,20}$/, "Numéro de téléphone invalide"),
    email,
    password,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Les mots de passe ne correspondent pas" });

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", fields: fieldErrors(parsed.error.issues) };
  const { full_name, phone } = parsed.data;
  const next = safeRedirect(formData.get("redirect"));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name, phone },
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    if (error.code === "weak_password") return { ok: false, message: "Mot de passe trop faible ou trop courant.", fields: { password: "Choisissez un mot de passe plus robuste" } };
    if (error.status === 429) return { ok: false, message: "Trop de demandes. Réessayez dans quelques minutes." };
    if (error.code === "user_already_exists") return { ok: false, message: "Un compte existe déjà avec cette adresse. Connectez-vous." };
    if (error.code === "email_address_invalid" || error.code === "email_address_not_authorized")
      return { ok: false, message: "Cette adresse e-mail n'a pas pu recevoir l'e-mail de confirmation. Vérifiez-la ou utilisez-en une autre.", fields: { email: "Adresse refusée" } };
    console.error("signUp", error.code, error.message);
    return { ok: false, message: "Inscription impossible pour le moment." };
  }
  if (data.session) {
    // Confirmation par e-mail désactivée : l'utilisateur est connecté immédiatement.
    revalidatePath("/", "layout");
    redirect(next);
  }
  return {
    ok: true,
    message: "Compte créé ! Un e-mail de confirmation vient de vous être envoyé : cliquez sur le lien pour activer votre compte.",
  };
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message, fields: { email: parsed.error.issues[0].message } };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/compte/mot-de-passe`,
  });
  if (error?.status === 429) return { ok: false, message: "Trop de demandes. Réessayez dans quelques minutes." };
  // Message identique que le compte existe ou non (pas d'énumération des comptes).
  return { ok: true, message: "Si un compte correspond à cette adresse, un lien de réinitialisation vient d'être envoyé." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = z
    .object({ password, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Les mots de passe ne correspondent pas" })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", fields: fieldErrors(parsed.error.issues) };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { ok: false, message: "Choisissez un mot de passe différent de l'actuel." };
    if (error.code === "weak_password") return { ok: false, message: "Mot de passe trop faible ou trop courant." };
    return { ok: false, message: "Modification impossible. Reconnectez-vous puis réessayez." };
  }
  return { ok: true, message: "Mot de passe modifié." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Nom trop court").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9 .-]{7,20})?$/, "Numéro de téléphone invalide"),
  address: z.string().trim().max(300),
  city: z.string().trim().max(80),
});

export async function updateProfile(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", fields: fieldErrors(parsed.error.issues) };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, message: "Session expirée. Reconnectez-vous." };
  const { error } = await supabase
    .from("profiles")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", auth.user.id);
  if (error) return { ok: false, message: "Enregistrement impossible." };
  revalidatePath("/compte");
  revalidatePath("/", "layout");
  return { ok: true, message: "Profil enregistré." };
}
