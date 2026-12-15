import { Breadcrumbs } from "@/components/catalog/breadcrumbs";

/** Mise en page commune des pages de contenu (à propos, livraison, CGV…). */
export function ContentShell({
  title,
  intro,
  eyebrow,
  updated,
  wide,
  children,
}: {
  title: string;
  intro?: string;
  eyebrow?: string;
  updated?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <article className={`mx-auto px-5 pb-24 pt-10 lg:pt-14 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: title }]} />
      <header className="mt-8 border-b border-line pb-8">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="font-display text-[clamp(2.4rem,5vw,3.8rem)] leading-tight">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg text-ink-soft">{intro}</p>}
        {updated && <p className="mt-4 text-xs uppercase tracking-widest text-ink-soft">Mise à jour le {updated}</p>}
      </header>
      <div className="mt-10">{children}</div>
    </article>
  );
}

/** Encadré signalant le caractère pédagogique / démonstratif d'une information. */
export function DemoNote({ children }: { children: React.ReactNode }) {
  return <p className="my-6 rounded-xl bg-gold/15 px-4 py-3 text-sm ring-1 ring-gold/40">{children}</p>;
}
