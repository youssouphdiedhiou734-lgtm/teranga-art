import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { CatalogView } from "@/components/catalog/catalog-view";
import { parseCatalogParams } from "@/lib/catalog";

export async function generateMetadata({ searchParams }: PageProps<"/boutique">): Promise<Metadata> {
  const p = parseCatalogParams(await searchParams);
  if (p.q) return { title: `Recherche « ${p.q} »`, robots: { index: false } };
  if (p.promo) return { title: "Promotions" };
  if (p.nouveau) return { title: "Nouveautés", description: "Les dernières créations arrivées chez TERANGA ART." };
  return {
    title: "Boutique",
    description: "Toutes les créations artisanales TERANGA ART : textiles, maroquinerie, bijoux, vannerie, céramique et décoration.",
  };
}

export default async function BoutiquePage({ searchParams }: PageProps<"/boutique">) {
  const params = parseCatalogParams(await searchParams);
  const title = params.q ? `Résultats pour « ${params.q} »` : params.promo ? "Promotions" : params.nouveau ? "Nouveautés" : "La boutique";

  return (
    <CatalogView
      basePath="/boutique"
      params={params}
      header={
        <header>
          <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Boutique" }]} />
          <p className="eyebrow mt-8">Fait main en Afrique de l&apos;Ouest</p>
          <h1 className="font-display mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1.02]">{title}</h1>
          {!params.q && (
            <p className="mt-4 max-w-2xl text-ink-soft">
              {params.promo
                ? "Une sélection de pièces à prix doux, dans la limite des stocks disponibles."
                : params.nouveau
                  ? "Les dernières pièces arrivées à l'atelier, ajoutées ces 30 derniers jours."
                  : "Textiles, cuir, perles, vannerie, terre et bois : chaque pièce est façonnée à la main par un artisan."}
            </p>
          )}
        </header>
      }
    />
  );
}
