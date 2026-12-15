import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { ContentShell } from "@/components/content/content-shell";
import { getSettings } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Questions fréquentes", description: "Commande, paiement, livraison, retours : les réponses aux questions fréquentes." };

export default async function FaqPage() {
  const { shipping } = await getSettings();
  const groups: { title: string; items: { q: string; a: React.ReactNode }[] }[] = [
    {
      title: "Commande",
      items: [
        { q: "Dois-je créer un compte pour commander ?", a: <>Oui. Le panier fonctionne sans compte, mais la validation demande une <Link href="/inscription">inscription</Link> rapide : elle permet de suivre vos commandes.</> },
        { q: "Comment suivre ma commande ?", a: <>Depuis <Link href="/compte">Mon compte</Link>, chaque commande affiche son numéro unique et son statut : en attente, confirmée, en préparation, expédiée, livrée ou annulée.</> },
        { q: "Un produit est indiqué épuisé, sera-t-il réapprovisionné ?", a: <>Les pièces sont faites main en petites séries. Écrivez-nous via la page <Link href="/contact">Contact</Link> pour savoir si une nouvelle série est prévue.</> },
      ],
    },
    {
      title: "Paiement",
      items: [
        { q: "Quels moyens de paiement acceptez-vous ?", a: "Wave, Orange Money et le paiement à la livraison." },
        { q: "Le paiement Wave ou Orange Money est-il réel ?", a: <><strong>Non, sur ce site il est simulé</strong> : il s&apos;agit d&apos;un projet pédagogique. Aucun débit n&apos;a lieu et aucune donnée bancaire n&apos;est demandée.</> },
        { q: "Les prix peuvent-ils changer pendant ma commande ?", a: "Le total est recalculé par notre serveur au moment de la validation, à partir des prix et du stock enregistrés en base : c'est ce montant qui s'affiche sur la confirmation." },
      ],
    },
    {
      title: "Livraison et retours",
      items: [
        { q: "Combien coûte la livraison ?", a: <>{formatPrice(shipping.home_fee)} à domicile, offerte dès {formatPrice(shipping.free_from)} d&apos;achats. Le retrait à l&apos;atelier est gratuit.</> },
        { q: "Quels sont les délais ?", a: <>24 à 72 heures à Ziguinchor et environs après confirmation. Détails sur la page <Link href="/livraison">Livraison et retours</Link>.</> },
        { q: "Puis-je retourner un article ?", a: "Oui, sous 7 jours après réception, pour un article non utilisé et dans son état d'origine." },
      ],
    },
    {
      title: "Compte et données",
      items: [
        { q: "J'ai oublié mon mot de passe.", a: <>Utilisez la page <Link href="/mot-de-passe-oublie">Mot de passe oublié</Link> pour recevoir un lien de réinitialisation.</> },
        { q: "Que faites-vous de mes données ?", a: <>Elles servent uniquement à gérer votre compte et vos commandes. Voir la <Link href="/confidentialite">politique de confidentialité</Link>.</> },
      ],
    },
  ];

  return (
    <ContentShell eyebrow="Aide" title="Questions fréquentes" intro="Vous ne trouvez pas votre réponse ? Écrivez-nous depuis la page Contact.">
      <div className="space-y-10">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="font-display mb-4 text-2xl">{g.title}</h2>
            <div className="divide-y divide-line rounded-2xl bg-surface ring-1 ring-line">
              {g.items.map((it) => (
                <details key={it.q} className="group px-5 [&_a]:text-accent [&_a]:underline">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                    {it.q}
                    <ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-5 leading-relaxed text-ink-soft">{it.a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}
        <Link href="/contact" className="btn btn-accent">Poser une autre question</Link>
      </div>
    </ContentShell>
  );
}
