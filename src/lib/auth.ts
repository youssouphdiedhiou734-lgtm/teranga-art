import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { Role } from "@/lib/types";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  role: Role;
};

/** Utilisateur courant, vérifié auprès du serveur d'authentification (getUser). */
export const getCurrentUser = cache(async () => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id,email,full_name,phone,address,city,role")
    .eq("id", data.user.id)
    .maybeSingle();
  return { user: data.user, profile: (profile as Profile | null) ?? null };
});

export async function requireUser(redirectTo = "/compte") {
  const current = await getCurrentUser();
  if (!current) redirect(`/connexion?redirect=${encodeURIComponent(redirectTo)}`);
  return current;
}

/** Vérifie le rôle côté serveur. À appeler dans chaque page et action d'administration. */
export async function requireRole(roles: Role[]) {
  const current = await getCurrentUser();
  if (!current) redirect("/connexion?redirect=/admin");
  if (!current.profile || !roles.includes(current.profile.role)) redirect("/?acces=refuse");
  return current as { user: NonNullable<typeof current>["user"]; profile: Profile };
}
