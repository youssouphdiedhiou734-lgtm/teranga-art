"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFormAction } from "@/components/forms/use-form-action";
import { Banknote, Home, Info, Smartphone, Store } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { placeOrder, type CheckoutState } from "@/app/actions/shop";
import { Field, FormAlert, SubmitButton } from "@/components/forms/form-ui";
import { formatPrice, imageUrl } from "@/lib/format";
import type { Profile } from "@/lib/auth";

type Props = {
  profile: Profile | null;
  email: string;
  homeFee: number;
  freeFrom: number;
  pickupAddress: string;
};

const PAYMENTS = [
  { value: "wave", label: "Wave", desc: "Paiement mobile — simulation", icon: Smartphone },
  { value: "orange_money", label: "Orange Money", desc: "Paiement mobile — simulation", icon: Smartphone },
  { value: "cash_on_delivery", label: "À la livraison", desc: "Espèces à la réception", icon: Banknote },
] as const;

export function CheckoutForm({ profile, email, homeFee, freeFrom, pickupAddress }: Props) {
  const { items, ready, subtotal, clear } = useCart();
  const router = useRouter();
  const [state, onSubmit, pending] = useFormAction<CheckoutState>(placeOrder, null);
  const [delivery, setDelivery] = useState<"home" | "pickup">("home");
  const [payment, setPayment] = useState<string>("wave");

  useEffect(() => {
    if (state?.ok) {
      clear();
      router.replace(`/commande/${state.orderNumber}`);
    }
  }, [state, clear, router]);

  if (!ready) return <div className="h-64" aria-busy />;
  if (state?.ok) return <p className="mt-10 text-ink-soft">Commande enregistrée, redirection…</p>;
  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-3xl bg-surface-2 p-10 text-center">
        <p className="font-display text-2xl">Votre panier est vide.</p>
        <Link href="/boutique" className="btn btn-accent mt-6">Voir la boutique</Link>
      </div>
    );
  }

  const fee = delivery === "home" && subtotal < freeFrom ? homeFee : 0;
  const errors = state && !state.ok ? state.fields ?? {} : {};

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-14" noValidate>
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ product_id: i.id, quantity: i.quantity })))} />

      <div className="space-y-10">
        {state && !state.ok && <FormAlert state={state} />}

        <fieldset className="space-y-5">
          <legend className="font-display mb-5 text-2xl">1. Vos coordonnées</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nom complet" name="full_name" defaultValue={profile?.full_name ?? ""} autoComplete="name" required error={errors.full_name} />
            <Field label="Téléphone" name="phone" type="tel" defaultValue={profile?.phone ?? ""} autoComplete="tel" required error={errors.phone} hint="Le livreur vous appellera à ce numéro." />
          </div>
          <p className="text-sm text-ink-soft">Confirmation associée au compte : {email}</p>
        </fieldset>

        <fieldset>
          <legend className="font-display mb-5 text-2xl">2. Livraison</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Choice name="delivery_method" value="home" checked={delivery === "home"} onChange={() => setDelivery("home")} icon={Home} title="Livraison à domicile" desc={subtotal >= freeFrom ? "Offerte" : formatPrice(homeFee)} />
            <Choice name="delivery_method" value="pickup" checked={delivery === "pickup"} onChange={() => setDelivery("pickup")} icon={Store} title="Retrait sur place" desc={`Gratuit — ${pickupAddress}`} />
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {delivery === "home" && (
              <Field label="Adresse" name="address" defaultValue={profile?.address ?? ""} autoComplete="street-address" placeholder="Quartier, rue, repère" required className="sm:col-span-2" error={errors.address} />
            )}
            <Field label="Ville" name="city" defaultValue={profile?.city ?? "Ziguinchor"} autoComplete="address-level2" required error={errors.city} />
          </div>
          <div className="mt-5">
            <label htmlFor="notes" className="label">Instructions (facultatif)</label>
            <textarea id="notes" name="notes" rows={3} maxLength={500} className="field" placeholder="Horaires, étage, précisions pour le livreur…" />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display mb-2 text-2xl">3. Paiement</legend>
          <p className="mb-5 flex items-start gap-2 text-sm text-ink-soft">
            <Info size={16} className="mt-0.5 shrink-0 text-gold" />
            Démonstration : Wave et Orange Money sont <strong className="text-ink">simulés</strong>, aucun argent n&apos;est débité.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {PAYMENTS.map((p) => (
              <Choice key={p.value} name="payment_method" value={p.value} checked={payment === p.value} onChange={() => setPayment(p.value)} icon={p.icon} title={p.label} desc={p.desc} />
            ))}
          </div>
          {errors.payment_method && <p className="mt-2 text-xs font-medium text-accent">{errors.payment_method}</p>}
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl bg-surface p-6 ring-1 ring-line lg:sticky lg:top-28 sm:p-8">
        <h2 className="font-display text-2xl">Votre commande</h2>
        <ul className="mt-6 space-y-4">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-4">
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                <Image src={imageUrl(i.image, 160)} alt="" fill sizes="56px" className="object-cover" />
                <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-primary-ink">{i.quantity}</span>
              </span>
              <span className="flex-1 text-sm leading-snug">{i.name}</span>
              <span className="whitespace-nowrap text-sm font-semibold">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-[0.95rem]">
          <div className="flex justify-between"><dt className="text-ink-soft">Sous-total</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-soft">Livraison</dt><dd>{fee === 0 ? "Gratuite" : formatPrice(fee)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd>{formatPrice(subtotal + fee)}</dd></div>
        </dl>
        <p className="mt-3 text-xs text-ink-soft">Montant confirmé par nos serveurs à la validation (prix et stock relus en base).</p>
        <SubmitButton pending={pending} pendingLabel="Validation…" className="btn btn-accent mt-6 w-full">Valider la commande</SubmitButton>
        <Link href="/panier" className="mt-4 block text-center text-sm text-ink-soft hover:text-accent">← Modifier le panier</Link>
      </aside>
    </form>
  );
}

function Choice({ name, value, checked, onChange, icon: Icon, title, desc }: { name: string; value: string; checked: boolean; onChange: () => void; icon: React.ComponentType<{ size?: number; className?: string }>; title: string; desc: string }) {
  return (
    <label className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${checked ? "border-accent bg-accent/5 ring-1 ring-accent" : "border-line hover:border-ink-soft"}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <Icon size={20} className={checked ? "text-accent" : "text-ink-soft"} />
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-ink-soft">{desc}</span>
      </span>
    </label>
  );
}
