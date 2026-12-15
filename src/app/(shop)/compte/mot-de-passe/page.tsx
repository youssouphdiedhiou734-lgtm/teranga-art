import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { NewPasswordForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/lib/auth";
import Link from "next/link";

export const metadata: Metadata = { title: "Mot de passe", robots: { index: false } };

export default async function PasswordPage() {
  await requireUser("/compte/mot-de-passe");
  return (
    <AuthShell eyebrow="Mon compte" title="Nouveau mot de passe" intro="Choisissez un mot de passe que vous n'utilisez nulle part ailleurs.">
      <NewPasswordForm />
      <p className="mt-6 text-center text-sm">
        <Link href="/compte" className="text-accent hover:underline">← Retour à mon compte</Link>
      </p>
    </AuthShell>
  );
}
