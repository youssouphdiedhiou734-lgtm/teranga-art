import Link from "next/link";
import { ContentShell, DemoNote } from "@/components/content/content-shell";
import { getSettings } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Livraison et retours", description: "Modes de livraison, frais, délais et retours chez TERANGA ART." };

export default async function ShippingPage() {
  const { shipping, contact } = await getSettings();
  return (
    <ContentShell eyebrow="Service client" title="Livraison et retours" intro="Deux façons de recevoir votre commande, des frais annoncés avant validation.">
      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
          <p className="label">Livraison à domicile</p>
          <p className="font-display text-3xl">{formatPrice(shipping.home_fee)}</p>
          <p className="mt-1 text-sm text-ink-soft">Offerte dès {formatPrice(shipping.free_from)} d&apos;achats</p>
        </div>
        <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
          <p className="label">Retrait à l&apos;atelier</p>
          <p className="font-display text-3xl">Gratuit</p>
          <p className="mt-1 text-sm text-ink-soft">{shipping.pickup_address}</p>
        </div>
      </div>
      <div className="prose-ta">
        <h2>Frais de livraison</h2>
        <p>Les frais sont calculés automatiquement au moment de la commande, d&apos;après le montant du panier et le mode choisi. Le récapitulatif affiche le total exact avant que vous ne validiez.</p>
        <h2>Délais indicatifs</h2>
        <ul>
          <li>Ziguinchor et environs : 24 à 72 heures après confirmation.</li>
          <li>Autres villes du Sénégal : selon le transporteur, nous vous contactons pour convenir de la livraison.</li>
          <li>Retrait à l&apos;atelier : dès que la commande passe au statut « En préparation » puis « Expédiée ».</li>
        </ul>
        <h2>Suivi de commande</h2>
        <p>Chaque commande reçoit un numéro unique (par exemple TA-261215-1001). Vous suivez son avancement depuis <Link href="/compte">votre compte</Link> : en attente, confirmée, en préparation, expédiée, livrée — ou annulée.</p>
        <h2>Retours</h2>
        <p>Vous pouvez demander un retour dans les 7 jours suivant la réception, pour un article non utilisé et dans son état d&apos;origine. Écrivez-nous via la page <Link href="/contact">Contact</Link> en indiquant votre numéro de commande{contact.email ? <> ou à {contact.email}</> : null}.</p>
        <DemoNote>Boutique de démonstration : aucune commande n&apos;est réellement expédiée. Les délais et conditions ci-dessus décrivent le fonctionnement prévu.</DemoNote>
      </div>
    </ContentShell>
  );
}
