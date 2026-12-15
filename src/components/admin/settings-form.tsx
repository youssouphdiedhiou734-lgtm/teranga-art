"use client";

import { saveSettings, type AdminState } from "@/app/actions/admin";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { useFormAction } from "@/components/forms/use-form-action";
import { Toggle } from "@/components/admin/form-controls";
import type { SiteSettings } from "@/lib/data";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, onSubmit, pending] = useFormAction<AdminState>(saveSettings, null);
  const e = state?.fields ?? {};
  return (
    <form onSubmit={onSubmit} className="space-y-8" noValidate>
      <FormAlert state={state} />
      <fieldset className="space-y-4">
        <legend className="font-display mb-2 text-xl">Bandeau d&apos;annonce</legend>
        <Field label="Texte" name="announcement_text" defaultValue={settings.announcement.text} error={e.announcement_text} />
        <Toggle label="Afficher le bandeau" name="announcement_enabled" defaultChecked={settings.announcement.enabled} />
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="font-display mb-2 text-xl">Livraison</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Frais de livraison à domicile (FCFA)" name="home_fee" type="number" min={0} step={500} defaultValue={settings.shipping.home_fee} error={e.home_fee} />
          <Field label="Livraison offerte dès (FCFA)" name="free_from" type="number" min={0} step={1000} defaultValue={settings.shipping.free_from} error={e.free_from} />
        </div>
        <Field label="Adresse de retrait" name="pickup_address" defaultValue={settings.shipping.pickup_address} error={e.pickup_address} />
        <p className="text-xs text-ink-soft">Ces montants sont relus par la fonction de commande côté serveur.</p>
      </fieldset>
      <fieldset className="space-y-4">
        <legend className="font-display mb-2 text-xl">Coordonnées</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="E-mail" name="contact_email" type="email" defaultValue={settings.contact.email} error={e.contact_email} />
          <Field label="Téléphone" name="contact_phone" defaultValue={settings.contact.phone} error={e.contact_phone} />
          <Field label="Adresse" name="contact_address" defaultValue={settings.contact.address} error={e.contact_address} />
          <Field label="Numéro WhatsApp" name="whatsapp" defaultValue={settings.contact.whatsapp} hint="Pour l'extension « Bouton WhatsApp » (ex. 221771234567)." error={e.whatsapp} />
        </div>
      </fieldset>
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="btn btn-accent">Enregistrer les réglages</SubmitButton>
    </form>
  );
}
