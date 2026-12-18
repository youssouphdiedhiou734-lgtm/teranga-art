import Link from "next/link";
import { Logo } from "@/components/logo";

/** 404 des adresses qui ne correspondent à aucune page (hors boutique). */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center px-5 lg:px-8">
          <Logo />
        </div>
      </header>
      <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-5 py-28 text-center">
        <p className="eyebrow">Erreur 404</p>
        <h1 className="font-display mt-3 text-[clamp(2.4rem,5vw,3.6rem)] leading-tight">Cette page s&apos;est égarée au marché.</h1>
        <p className="mt-4 text-ink-soft">La pièce ou la page demandée n&apos;existe pas, ou n&apos;est plus disponible.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/boutique" className="btn btn-accent">Voir la boutique</Link>
          <Link href="/" className="btn btn-outline">Retour à l&apos;accueil</Link>
        </div>
      </div>
    </main>
  );
}
