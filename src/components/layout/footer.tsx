import Link from "next/link";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/extensions/newsletter-form";
import type { SiteSettings } from "@/lib/data";

export function Footer({
  categories,
  pages,
  contact,
  newsletter,
}: {
  categories: { id: string; name: string; slug: string }[];
  pages: { title: string; slug: string }[];
  contact: SiteSettings["contact"];
  newsletter: boolean;
}) {
  return (
    <footer className="mt-24 bg-[#173f32] text-[#f7f3ea]">
      {newsletter && (
        <div className="border-b border-white/10">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 py-12 md:grid-cols-2 md:items-center lg:px-8">
            <div>
              <p className="eyebrow">Lettre d&apos;information</p>
              <h2 className="font-display mt-2 text-3xl">Les nouvelles pièces, en avant-première.</h2>
            </div>
            <NewsletterForm />
          </div>
        </div>
      )}
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#d9c5a2]">
            L&apos;artisanat africain à portée de main. Des pièces façonnées à la main, sélectionnées à Ziguinchor.
          </p>
          <address className="mt-5 space-y-1 text-sm not-italic text-[#f7f3ea]/80">
            <p>{contact.address}</p>
            {contact.phone && <p>{contact.phone}</p>}
            {contact.email && <p>{contact.email}</p>}
          </address>
        </div>
        <FooterCol title="Boutique">
          <FooterLink href="/boutique">Toute la collection</FooterLink>
          {categories.slice(0, 6).map((c) => (
            <FooterLink key={c.id} href={`/categorie/${c.slug}`}>
              {c.name}
            </FooterLink>
          ))}
        </FooterCol>
        <FooterCol title="TERANGA ART">
          <FooterLink href="/a-propos">Notre histoire</FooterLink>
          {pages.map((p) => (
            <FooterLink key={p.slug} href={`/p/${p.slug}`}>
              {p.title}
            </FooterLink>
          ))}
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href="/faq">Questions fréquentes</FooterLink>
          <FooterLink href="/plan-du-site">Plan du site</FooterLink>
        </FooterCol>
        <FooterCol title="Service client">
          <FooterLink href="/compte">Mon compte</FooterLink>
          <FooterLink href="/livraison">Livraison et retrait</FooterLink>
          <FooterLink href="/cgv">Conditions générales de vente</FooterLink>
          <FooterLink href="/mentions-legales">Mentions légales</FooterLink>
          <FooterLink href="/confidentialite">Confidentialité</FooterLink>
        </FooterCol>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-[#d9c5a2] sm:flex-row sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} TERANGA ART — Projet réalisé dans le cadre du CPS Développement Web.</p>
          <p>Site de démonstration : produits fictifs, paiements simulés.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="eyebrow !text-[#b69a60]">{title}</h3>
      <ul className="mt-4 space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-[#f7f3ea]/85 transition-colors hover:text-[#d9c5a2]">
        {children}
      </Link>
    </li>
  );
}
