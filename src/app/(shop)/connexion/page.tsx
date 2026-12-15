import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default async function SignInPage({ searchParams }: PageProps<"/connexion">) {
  const sp = await searchParams;
  const redirectTo = safeRedirect(sp.redirect);
  if (await getCurrentUser()) redirect(redirectTo);
  const notice = sp.erreur === "lien" ? "Ce lien est invalide ou a expiré. Recommencez la démarche." : undefined;
  return (
    <AuthShell
      eyebrow="Espace client"
      title="Bon retour parmi nous"
      intro={redirectTo.startsWith("/commande") ? "Connectez-vous pour finaliser votre commande. Votre panier est conservé." : "Connectez-vous pour suivre vos commandes."}
    >
      <SignInForm redirectTo={redirectTo} notice={notice} />
    </AuthShell>
  );
}
