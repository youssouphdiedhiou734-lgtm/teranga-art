import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, type Crumb } from "@/components/catalog/breadcrumbs";
import { CatalogView } from "@/components/catalog/catalog-view";
import { categoryWithDescendants, getCategories } from "@/lib/data";
import { parseCatalogParams } from "@/lib/catalog";

async function findCategory(slug: string) {
  const all = await getCategories();
  const category = all.find((c) => c.slug === slug);
  if (!category) return null;
  const parent = category.parent_id ? all.find((c) => c.id === category.parent_id) ?? null : null;
  const children = all.filter((c) => c.parent_id === category.id);
  return { category, parent, children };
}

export async function generateMetadata({ params }: PageProps<"/categorie/[slug]">): Promise<Metadata> {
  const found = await findCategory((await params).slug);
  if (!found) return { title: "Catégorie introuvable" };
  return {
    title: found.category.name,
    description: found.category.description ?? `${found.category.name} — artisanat africain fait main, TERANGA ART.`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/categorie/[slug]">) {
  const { slug } = await params;
  const found = await findCategory(slug);
  if (!found) notFound();
  const { category, parent, children } = found;
  const ids = await categoryWithDescendants(category.id);

  const crumbs: Crumb[] = [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/boutique" },
  ];
  if (parent) crumbs.push({ label: parent.name, href: `/categorie/${parent.slug}` });
  crumbs.push({ label: category.name });

  return (
    <CatalogView
      basePath={`/categorie/${category.slug}`}
      params={parseCatalogParams(await searchParams)}
      categoryIds={ids}
      activeCategorySlug={category.slug}
      header={
        <header>
          <Breadcrumbs items={crumbs} />
          <p className="eyebrow mt-8">{parent ? parent.name : "Collection"}</p>
          <h1 className="font-display mt-2 text-[clamp(2.4rem,5vw,4rem)] leading-[1.02]">{category.name}</h1>
          {category.description && <p className="mt-4 max-w-2xl text-ink-soft">{category.description}</p>}
          {children.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Sous-catégories">
              {children.map((c) => (
                <li key={c.id}>
                  <Link href={`/categorie/${c.slug}`} className="inline-block rounded-full border border-line px-4 py-2 text-sm hover:border-accent hover:text-accent">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </header>
      }
    />
  );
}
