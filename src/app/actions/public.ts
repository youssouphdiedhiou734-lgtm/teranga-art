"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { ok: boolean; message: string } | null;

const emailSchema = z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254);

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data });
  if (error && error.code !== "23505") return { ok: false, message: "Inscription impossible pour le moment." };
  return { ok: true, message: "Merci ! Votre inscription est enregistrée." };
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(120),
  email: emailSchema,
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10, "Message trop court (10 caractères minimum)").max(5000),
});

export async function sendContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert(parsed.data);
  if (error) return { ok: false, message: "Envoi impossible pour le moment. Réessayez plus tard." };
  return { ok: true, message: "Message envoyé. Nous vous répondrons rapidement." };
}
