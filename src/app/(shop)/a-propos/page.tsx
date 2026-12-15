import Image from "next/image";
import Link from "next/link";
import { HandHeart, MapPin, ShieldCheck } from "lucide-react";
import { ContentShell, DemoNote } from "@/components/content/content-shell";
import { getCategories } from "@/lib/data";

export const metadata = { title: "À propos", description: "TERANGA ART, boutique d'artisanat africain basée à Ziguinchor : notre démarche et nos engagements." };

export default async function AboutPage() {
  const categories = await getCategories();
  const image = categories.find((c) => c.image_url)?.image_url;
  return (
    <ContentShell eyebrow="Notre histoire" title="À propos de TERANGA ART" intro="« Teranga » signifie hospitalité en wolof. Nous voulons rendre l'artisanat africain accessible, en ligne, avec la même chaleur qu'au marché." wide>
      <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="prose-ta text-[1.05rem]">
          <h2>Notre démarche</h2>
          <p>TERANGA ART réunit des pièces façonnées à la main : textiles wax et bogolan, bijoux, maroquinerie, vannerie, poterie, objets de décoration et soins naturels. Chaque catégorie de la boutique correspond à un savoir-faire.</p>
          <p>Nous privilégions les petites séries et la transparence : chaque fiche produit indique la référence, le prix en francs CFA et le stock réellement disponible.</p>
          <h2>Nos engagements</h2>
          <ul>
            <li><strong>Prix justes et clairs</strong> : les montants affichés sont ceux qui sont facturés ; le total de la commande est recalculé par notre serveur.</li>
            <li><strong>Données protégées</strong> : comptes sécurisés, aucune donnée bancaire collectée (voir la <Link href="/confidentialite">politique de confidentialité</Link>).</li>
            <li><strong>Honnêteté</strong> : pas de faux avis, pas de fausses certifications.</li>
          </ul>
          <DemoNote>Ce site est un projet réalisé pour l&apos;épreuve CPS Développement Web. Le catalogue est composé de <strong>produits de démonstration</strong> et les paiements sont <strong>simulés</strong> : aucune commande n&apos;est réellement expédiée ni débitée.</DemoNote>
        </div>
        <div className="space-y-6">
          {image && (
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
              <Image src={image} alt="Pièces artisanales de la boutique" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
            </div>
          )}
          <ul className="grid gap-3">
            {[
              { icon: HandHeart, t: "Fait main", d: "Des pièces artisanales, en petites séries." },
              { icon: MapPin, t: "Basé à Ziguinchor", d: "Livraison à domicile ou retrait à l'atelier." },
              { icon: ShieldCheck, t: "Commande sécurisée", d: "Prix et stock vérifiés côté serveur." },
            ].map((x) => (
              <li key={x.t} className="flex gap-4 rounded-2xl bg-surface p-4 ring-1 ring-line">
                <x.icon className="mt-0.5 shrink-0 text-accent" size={22} />
                <span><strong className="block">{x.t}</strong><span className="text-sm text-ink-soft">{x.d}</span></span>
              </li>
            ))}
          </ul>
          <Link href="/boutique" className="btn btn-accent w-full">Découvrir la boutique</Link>
        </div>
      </div>
    </ContentShell>
  );
}
