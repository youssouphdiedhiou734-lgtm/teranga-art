import "server-only";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Client « service role » : contourne RLS. UNIQUEMENT côté serveur,
 * et uniquement après vérification du rôle admin (voir requireRole).
 * La clé n'est jamais exposée au navigateur (pas de préfixe NEXT_PUBLIC_).
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante (variable serveur).");
  return createClient(env.supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
