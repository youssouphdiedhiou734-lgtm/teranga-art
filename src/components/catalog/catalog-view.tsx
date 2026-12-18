import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { FiltersPanel } from "@/components/catalog/filters-panel";
import { SortSelect } from "@/components/catalog/sort-select";
import { getCategoryTree, getProducts } from "@/lib/data";
import { catalogHref, NEW_DAYS, PER_PAGE, SORTS, toProductQuery, type CatalogParams, type CatalogSort } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

type Props = {
  basePath: string;
  params: CatalogParams;
  /** Catégorie courante (page /categorie/[slug]) : ses ids et ceux de ses sous-catégories. */
  categoryIds?: string[];
  activeCategorySlug?: string;
  header: React.ReactNode;
};

export async function CatalogView({ basePath, params, categoryIds, activeCategorySlug, header }: Props) {
  const [tree, { products, total }] = await Promise.all([
    getCategoryTree(),
    getProducts(toProductQuery(params, categoryIds)),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const href = (o: Partial<CatalogParams>) => catalogHref(basePath, params, o);

  const chips: { label: string; href: string }[] = [];
  if (params.q) chips.push({ label: `« ${params.q} »`, href: href({ q: "" }) });
  if (params.min != null) chips.push({ label: `dès ${formatPrice(params.min)}`, href: href({ min: undefined }) });
  if (params.max != null) chips.push({ label: `jusqu'à ${formatPrice(params.max)}`, href: href({ max: undefined }) });
  if (params.nouveau) chips.push({ label: "Nouveautés", href: href({ nouveau: false }) });
  if (params.promo) chips.push({ label: "En promotion", href: href({ promo: false }) });
  if (params.stock) chips.push({ label: "Disponible", href: href({ stock: false }) });

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 lg:px-8 lg:pt-14">
      {header}

      <div className="mt-10 grid gap-10 lg:grid-cols-[260px_1fr]">
        <FiltersPanel activeCount={chips.length}>
          <form action={basePath} method="get" className="space-y-8">
            {params.tri !== "recent" && <input type="hidden" name="tri" value={params.tri} />}

            <div>
              <label htmlFor="q" className="label">Rechercher</label>
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
                <input id="q" name="q" type="search" defaultValue={params.q} placeholder="Panier, wax, bogolan…" className="field !pl-10" />
              </div>
            </div>

            <nav aria-label="Catégories">
              <p className="label">Catégories</p>
              <ul className="space-y-1 text-[0.95rem]">
                <li>
                  <Link href="/boutique" className={`block rounded-lg px-3 py-1.5 hover:bg-surface-2 ${!activeCategorySlug ? "bg-surface-2 font-semibold" : ""}`}>
                    Toute la boutique
                  </Link>
                </li>
                {tree.map((c) => {
                  const inBranch = c.slug === activeCategorySlug || c.children.some((s) => s.slug === activeCategorySlug);
                  return (
                    <li key={c.id}>
                      <Link
                        href={`/categorie/${c.slug}`}
                        aria-current={c.slug === activeCategorySlug ? "page" : undefined}
                        className={`block rounded-lg px-3 py-1.5 hover:bg-surface-2 ${c.slug === activeCategorySlug ? "bg-surface-2 font-semibold" : ""}`}
                      >
                        {c.name}
                      </Link>
                      {inBranch && c.children.length > 0 && (
                        <ul className="ml-3 mt-1 space-y-0.5 border-l border-line pl-3 text-sm">
                          {c.children.map((s) => (
                            <li key={s.id}>
                              <Link
                                href={`/categorie/${s.slug}`}
                                aria-current={s.slug === activeCategorySlug ? "page" : undefined}
                                className={`block rounded-md px-2 py-1 hover:text-accent ${s.slug === activeCategorySlug ? "font-semibold text-accent" : "text-ink-soft"}`}
                              >
                                {s.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            <fieldset>
              <legend className="label">Prix (FCFA)</legend>
              <div className="grid grid-cols-2 gap-3">
                <input name="min" type="number" min={0} step={500} inputMode="numeric" defaultValue={params.min} placeholder="Min" aria-label="Prix minimum" className="field" />
                <input name="max" type="number" min={0} step={500} inputMode="numeric" defaultValue={params.max} placeholder="Max" aria-label="Prix maximum" className="field" />
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="label">Affiner</legend>
              <label className="flex cursor-pointer items-center gap-3 text-[0.95rem]">
                <input type="checkbox" name="nouveau" value="1" defaultChecked={params.nouveau} className="h-4 w-4 accent-[var(--accent)]" />
                Nouveautés ({NEW_DAYS} derniers jours)
              </label>
              <label className="flex cursor-pointer items-center gap-3 text-[0.95rem]">
                <input type="checkbox" name="promo" value="1" defaultChecked={params.promo} className="h-4 w-4 accent-[var(--accent)]" />
                En promotion
              </label>
              <label className="flex cursor-pointer items-center gap-3 text-[0.95rem]">
                <input type="checkbox" name="stock" value="1" defaultChecked={params.stock} className="h-4 w-4 accent-[var(--accent)]" />
                Disponible uniquement
              </label>
            </fieldset>

            <div className="flex flex-col gap-2">
              <button type="submit" className="btn btn-primary w-full !justify-center">Appliquer</button>
              {chips.length > 0 && (
                <Link href={catalogHref(basePath, params, { q: "", min: undefined, max: undefined, promo: false, nouveau: false, stock: false })} className="text-center text-sm text-ink-soft underline-offset-4 hover:underline">
                  Effacer les filtres
                </Link>
              )}
            </div>
          </form>
        </FiltersPanel>

        <section aria-labelledby="resultats">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
            <p id="resultats" className="text-sm text-ink-soft" aria-live="polite">
              <strong className="text-ink">{total}</strong> pièce{total > 1 ? "s" : ""}
              {pages > 1 && <> · page {Math.min(params.page, pages)} sur {pages}</>}
            </p>
            <SortSelect
              value={params.tri}
              options={(Object.keys(SORTS) as CatalogSort[]).map((k) => ({ value: k, label: SORTS[k].label, href: href({ tri: k }) }))}
            />
          </div>

          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Filtres actifs">
              {chips.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-sm hover:bg-sand/60">
                    {c.label} <X size={13} aria-label="retirer" />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {products.length === 0 ? (
            <div className="mt-16 text-center">
              <p className="font-display text-3xl">Aucune pièce ne correspond.</p>
              <p className="mt-3 text-ink-soft">Essayez d&apos;élargir la fourchette de prix ou de retirer un filtre.</p>
              <Link href="/boutique" className="btn btn-accent mt-8">Voir toute la boutique</Link>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 3} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1.5">
              <PageLink href={href({ page: params.page - 1 })} disabled={params.page <= 1} label="Page précédente">
                <ChevronLeft size={18} />
              </PageLink>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={href({ page: n })}
                  aria-current={n === params.page ? "page" : undefined}
                  className={`grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm ${n === params.page ? "bg-primary font-semibold text-primary-ink" : "hover:bg-surface-2"}`}
                >
                  {n}
                </Link>
              ))}
              <PageLink href={href({ page: params.page + 1 })} disabled={params.page >= pages} label="Page suivante">
                <ChevronRight size={18} />
              </PageLink>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

function PageLink({ href, disabled, label, children }: { href: string; disabled: boolean; label: string; children: React.ReactNode }) {
  if (disabled)
    return (
      <span aria-disabled className="grid h-10 w-10 place-items-center rounded-full text-ink-soft/40">
        {children}
      </span>
    );
  return (
    <Link href={href} aria-label={label} className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2">
      {children}
    </Link>
  );
}
