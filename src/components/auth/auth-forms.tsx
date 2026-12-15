"use client";

import Link from "next/link";
import { useFormAction } from "@/components/forms/use-form-action";
import { requestPasswordReset, signIn, signUp, updatePassword, updateProfile, type AuthState } from "@/app/actions/auth";
import { Field, FormAlert, PasswordField, SubmitButton } from "@/components/forms/form-ui";
import type { Profile } from "@/lib/auth";

export function SignInForm({ redirectTo, notice }: { redirectTo: string; notice?: string }) {
  const [state, onSubmit, pending] = useFormAction<AuthState>(signIn, notice ? { ok: false, message: notice } : null);
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <input type="hidden" name="redirect" value={redirectTo} />
      <FormAlert state={state} />
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required error={state?.fields?.email} />
      <PasswordField label="Mot de passe" name="password" autoComplete="current-password" required error={state?.fields?.password} />
      <div className="text-right">
        <Link href="/mot-de-passe-oublie" className="text-sm text-accent hover:underline">
          Mot de passe oublié ?
        </Link>
      </div>
      <SubmitButton pending={pending} pendingLabel="Connexion…">Se connecter</SubmitButton>
      <p className="text-center text-sm text-ink-soft">
        Pas encore de compte ?{" "}
        <Link href={`/inscription?redirect=${encodeURIComponent(redirectTo)}`} className="font-semibold text-accent hover:underline">
          Créer un compte
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm({ redirectTo }: { redirectTo: string }) {
  const [state, onSubmit, pending] = useFormAction<AuthState>(signUp, null);
  if (state?.ok) return <FormAlert state={state} />;
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <input type="hidden" name="redirect" value={redirectTo} />
      <FormAlert state={state} />
      <Field label="Nom complet" name="full_name" autoComplete="name" required error={state?.fields?.full_name} />
      <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" placeholder="77 000 00 00" required error={state?.fields?.phone} />
      <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" required error={state?.fields?.email} />
      <PasswordField
        label="Mot de passe"
        name="password"
        autoComplete="new-password"
        required
        hint="8 caractères minimum, avec au moins une lettre et un chiffre."
        error={state?.fields?.password}
      />
      <PasswordField label="Confirmer le mot de passe" name="confirm" id="confirm" autoComplete="new-password" required error={state?.fields?.confirm} />
      <SubmitButton pending={pending} pendingLabel="Création du compte…">Créer mon compte</SubmitButton>
      <p className="text-center text-sm text-ink-soft">
        Déjà client ?{" "}
        <Link href={`/connexion?redirect=${encodeURIComponent(redirectTo)}`} className="font-semibold text-accent hover:underline">
          Se connecter
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, onSubmit, pending] = useFormAction<AuthState>(requestPasswordReset, null);
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <Field label="Adresse e-mail du compte" name="email" type="email" autoComplete="email" required error={state?.fields?.email} />
      <SubmitButton pending={pending} pendingLabel="Envoi…">Recevoir le lien</SubmitButton>
      <p className="text-center text-sm">
        <Link href="/connexion" className="text-accent hover:underline">← Retour à la connexion</Link>
      </p>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, onSubmit, pending] = useFormAction<AuthState>(updatePassword, null);
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <PasswordField label="Nouveau mot de passe" name="password" autoComplete="new-password" required hint="8 caractères minimum, avec au moins une lettre et un chiffre." error={state?.fields?.password} />
      <PasswordField label="Confirmer" name="confirm" id="confirm" autoComplete="new-password" required error={state?.fields?.confirm} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="btn btn-primary w-full">Enregistrer le mot de passe</SubmitButton>
    </form>
  );
}

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, onSubmit, pending] = useFormAction<AuthState>(updateProfile, null);
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <FormAlert state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom complet" name="full_name" defaultValue={profile?.full_name ?? ""} autoComplete="name" required error={state?.fields?.full_name} />
        <Field label="Téléphone" name="phone" type="tel" defaultValue={profile?.phone ?? ""} autoComplete="tel" error={state?.fields?.phone} />
        <Field label="Adresse" name="address" defaultValue={profile?.address ?? ""} autoComplete="street-address" className="sm:col-span-2" error={state?.fields?.address} />
        <Field label="Ville" name="city" defaultValue={profile?.city ?? ""} autoComplete="address-level2" error={state?.fields?.city} />
      </div>
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="btn btn-primary">Enregistrer</SubmitButton>
    </form>
  );
}
