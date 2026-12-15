import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-28 text-center">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="font-display mt-3 text-[clamp(2.4rem,5vw,3.6rem)] leading-tight">Cette page s&apos;est égarée au marché.</h1>
      <p className="mt-4 text-ink-soft">La pièce ou la page demandée n&apos;existe pas, ou n&apos;est plus disponible.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/boutique" className="btn btn-accent">Voir la boutique</Link>
        <Link href="/" className="btn btn-outline">Retour à l&apos;accueil</Link>
      </div>
    </div>
  );
}
