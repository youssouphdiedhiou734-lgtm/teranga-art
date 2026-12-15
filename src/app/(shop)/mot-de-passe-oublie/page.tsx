import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell eyebrow="Espace client" title="Mot de passe oublié" intro="Indiquez votre adresse e-mail : nous vous enverrons un lien pour en choisir un nouveau.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
