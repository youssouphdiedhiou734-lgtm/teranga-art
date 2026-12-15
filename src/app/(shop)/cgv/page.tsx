import Link from "next/link";
import { ContentShell, DemoNote } from "@/components/content/content-shell";
import { getSettings } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Conditions générales de vente" };

export default async function CgvPage() {
  const { shipping } = await getSettings();
  return (
    <ContentShell title="Conditions générales de vente" updated="15 décembre 2026">
      <div className="prose-ta">
        <DemoNote>TERANGA ART est un site pédagogique. Les présentes conditions décrivent le fonctionnement de la boutique ; aucun contrat de vente réel n&apos;est conclu et aucun paiement réel n&apos;est effectué.</DemoNote>
        <h2>1. Objet</h2>
        <p>Les présentes conditions régissent les commandes passées sur le site TERANGA ART entre la boutique et toute personne disposant d&apos;un compte client.</p>
        <h2>2. Produits</h2>
        <p>Les produits sont décrits avec la plus grande exactitude possible (photos, description, référence). Les pièces étant faites main, de légères variations de couleur ou de forme peuvent exister. Les produits signalés « démonstration » sont fictifs.</p>
        <h2>3. Prix</h2>
        <p>Les prix sont indiqués en francs CFA (FCFA), toutes taxes comprises. Le prix applicable est celui affiché au moment de la validation ; il est vérifié par notre serveur, et non par votre navigateur.</p>
        <h2>4. Commande</h2>
        <p>La commande nécessite un compte client. Après validation, un numéro unique est attribué et la quantité commandée est réservée sur le stock. Une commande peut prendre les statuts : en attente, confirmée, en préparation, expédiée, livrée, annulée.</p>
        <h2>5. Paiement</h2>
        <p>Trois moyens sont proposés : Wave, Orange Money et paiement à la livraison. <strong>Sur ce site, Wave et Orange Money sont simulés</strong> : aucun débit n&apos;a lieu. Aucune donnée bancaire n&apos;est demandée ni conservée.</p>
        <h2>6. Livraison</h2>
        <p>Livraison à domicile ({formatPrice(shipping.home_fee)}, offerte dès {formatPrice(shipping.free_from)}) ou retrait gratuit à l&apos;atelier. Détails sur la page <Link href="/livraison">Livraison et retours</Link>.</p>
        <h2>7. Annulation et retours</h2>
        <p>Une commande peut être annulée tant qu&apos;elle n&apos;est pas expédiée ; les articles sont alors remis en stock. Les retours sont possibles sous 7 jours après réception, pour un article non utilisé.</p>
        <h2>8. Données personnelles</h2>
        <p>Le traitement de vos données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.</p>
        <h2>9. Contact</h2>
        <p>Pour toute question, utilisez la page <Link href="/contact">Contact</Link>.</p>
      </div>
    </ContentShell>
  );
}
