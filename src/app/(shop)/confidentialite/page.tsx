import Link from "next/link";
import { ContentShell } from "@/components/content/content-shell";

export const metadata = { title: "Politique de confidentialité" };

export default function PrivacyPage() {
  return (
    <ContentShell title="Politique de confidentialité" intro="Quelles données nous collectons, pourquoi, et comment elles sont protégées." updated="15 décembre 2026">
      <div className="prose-ta">
        <h2>Données collectées</h2>
        <ul>
          <li><strong>Compte client</strong> : nom, adresse e-mail, téléphone, adresse et ville de livraison.</li>
          <li><strong>Commandes</strong> : articles, montants, mode de livraison et de paiement, statut.</li>
          <li><strong>Formulaire de contact</strong> : nom, e-mail, objet et message.</li>
          <li><strong>Lettre d&apos;information</strong> : adresse e-mail, si vous vous inscrivez.</li>
        </ul>
        <p>Aucune donnée bancaire n&apos;est collectée : les paiements Wave et Orange Money sont simulés sur ce site.</p>
        <h2>Utilisation</h2>
        <p>Ces données servent uniquement à gérer votre compte, traiter et suivre vos commandes et répondre à vos messages. Elles ne sont ni vendues ni cédées.</p>
        <h2>Sécurité</h2>
        <ul>
          <li>Les mots de passe ne sont jamais stockés en clair : ils sont gérés et chiffrés par le service d&apos;authentification (Supabase Auth).</li>
          <li>Chaque table de la base est protégée par des règles d&apos;accès (Row Level Security) : un client ne peut voir que ses propres commandes.</li>
          <li>Les échanges avec le site sont chiffrés (HTTPS).</li>
        </ul>
        <h2>Cookies</h2>
        <p>Le site utilise uniquement des cookies techniques nécessaires à la connexion. Le panier est conservé dans le stockage local de votre navigateur. Aucun cookie publicitaire ni de mesure d&apos;audience tierce n&apos;est utilisé.</p>
        <h2>Durée de conservation</h2>
        <p>Les données du compte sont conservées tant que le compte existe. Les messages de contact sont conservés le temps nécessaire au traitement de la demande.</p>
        <h2>Vos droits</h2>
        <p>Vous pouvez consulter et modifier vos informations depuis <Link href="/compte">votre compte</Link>, et demander la suppression de votre compte via la page <Link href="/contact">Contact</Link>.</p>
      </div>
    </ContentShell>
  );
}
