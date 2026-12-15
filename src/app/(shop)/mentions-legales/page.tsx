import Link from "next/link";
import { ContentShell, DemoNote } from "@/components/content/content-shell";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Mentions légales" };

export default async function LegalPage() {
  const { contact } = await getSettings();
  return (
    <ContentShell title="Mentions légales" updated="15 décembre 2026">
      <div className="prose-ta">
        <DemoNote>Site réalisé dans le cadre de l&apos;épreuve <strong>CPS Développement Web</strong>. Il ne s&apos;agit pas d&apos;une entreprise immatriculée : avant toute exploitation commerciale, ces mentions devraient être complétées (raison sociale, NINEA, registre du commerce, directeur de publication).</DemoNote>
        <h2>Éditeur du site</h2>
        <p>TERANGA ART — projet pédagogique.<br />Adresse : {contact.address}<br />{contact.email && <>E-mail : {contact.email}<br /></>}{contact.phone && <>Téléphone : {contact.phone}</>}</p>
        <p>Les coordonnées affichées sont des coordonnées de démonstration, modifiables depuis l&apos;administration.</p>
        <h2>Hébergement</h2>
        <ul>
          <li><strong>Application web</strong> : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com</li>
          <li><strong>Base de données, authentification et stockage des images</strong> : Supabase Inc. — supabase.com (serveurs situés en Irlande, région eu-west-1)</li>
        </ul>
        <h2>Propriété intellectuelle</h2>
        <p>Le code, la charte graphique et les textes du site sont la propriété de leur auteur. Les photographies de démonstration proviennent d&apos;Unsplash et sont utilisées selon la licence Unsplash.</p>
        <h2>Données personnelles</h2>
        <p>Voir la <Link href="/confidentialite">politique de confidentialité</Link>.</p>
      </div>
    </ContentShell>
  );
}
