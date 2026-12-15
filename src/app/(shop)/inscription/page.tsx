import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Créer un compte", robots: { index: false } };

export default async function SignUpPage({ searchParams }: PageProps<"/inscription">) {
  const redirectTo = safeRedirect((await searchParams).redirect);
  if (await getCurrentUser()) redirect(redirectTo);
  return (
    <AuthShell eyebrow="Bienvenue" title="Créer votre compte" intro="Commandez plus vite et retrouvez l'historique de vos achats.">
      <SignUpForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
