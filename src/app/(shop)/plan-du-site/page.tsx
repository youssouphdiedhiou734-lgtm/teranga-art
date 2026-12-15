import Link from "next/link";
import { ContentShell } from "@/components/content/content-shell";
import { getCategoryTree, getFooterPages } from "@/lib/data";

export const metadata = { title: "Plan du site" };

const SECTIONS = [
  { title: "Boutique", links: [["Accueil", "/"], ["Tous les produits", "/boutique"], ["Promotions", "/boutique?promo=1"], ["Panier", "/panier"]] },
  { title: "Mon compte", links: [["Connexion", "/connexion"], ["Créer un compte", "/inscription"], ["Mon compte et mes commandes", "/compte"], ["Mot de passe oublié", "/mot-de-passe-oublie"]] },
  { title: "Informations", links: [["À propos", "/a-propos"], ["Contact", "/contact"], ["Questions fréquentes", "/faq"], ["Livraison et retours", "/livraison"]] },
  { title: "Légal", links: [["Conditions générales de vente", "/cgv"], ["Mentions légales", "/mentions-legales"], ["Politique de confidentialité", "/confidentialite"]] },
] as const;

export default async function SitemapPage() {
  const [tree, pages] = await Promise.all([getCategoryTree(), getFooterPages()]);
  return (
    <ContentShell title="Plan du site" intro="Toutes les pages de TERANGA ART en un coup d'œil." wide>
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        <section className="sm:col-span-2 lg:col-span-1 lg:row-span-2">
          <h2 className="font-display mb-4 text-2xl">Catégories</h2>
          <ul className="space-y-4">
            {tree.map((c) => (
              <li key={c.id}>
                <Link href={`/categorie/${c.slug}`} className="font-semibold hover:text-accent">{c.name}</Link>
                {c.children.length > 0 && (
                  <ul className="mt-1.5 space-y-1 border-l border-line pl-4 text-sm">
                    {c.children.map((s) => (
                      <li key={s.id}><Link href={`/categorie/${s.slug}`} className="text-ink-soft hover:text-accent">{s.name}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="font-display mb-4 text-2xl">{s.title}</h2>
            <ul className="space-y-2">
              {s.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-accent">{label}</Link></li>
              ))}
            </ul>
          </section>
        ))}
        {pages.length > 0 && (
          <section>
            <h2 className="font-display mb-4 text-2xl">Pages</h2>
            <ul className="space-y-2">
              {pages.map((p) => (
                <li key={p.slug}><Link href={`/p/${p.slug}`} className="hover:text-accent">{p.title}</Link></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </ContentShell>
  );
}
