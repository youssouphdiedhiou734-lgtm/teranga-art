import type { ProductQuery } from "@/lib/data";

export type RawSearchParams = Record<string, string | string[] | undefined>;

/** Paramètres d'URL du catalogue, en français et lisibles. */
export type CatalogParams = {
  q: string;
  min?: number;
  max?: number;
  promo: boolean;
  /** Nouveautés : produits ajoutés depuis NEW_DAYS jours. */
  nouveau: boolean;
  stock: boolean;
  tri: CatalogSort;
  page: number;
};

export const SORTS = {
  recent: { label: "Nouveautés", query: "recent" },
  "prix-asc": { label: "Prix croissant", query: "price_asc" },
  "prix-desc": { label: "Prix décroissant", query: "price_desc" },
  nom: { label: "Nom (A → Z)", query: "name" },
} as const satisfies Record<string, { label: string; query: ProductQuery["sort"] }>;

export type CatalogSort = keyof typeof SORTS;

export const PER_PAGE = 12;

/** Un produit est une « nouveauté » pendant ce nombre de jours après son ajout. */
export const NEW_DAYS = 30;

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

function positiveInt(v: string) {
  const n = Number.parseInt(v.replace(/\s/g, ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function parseCatalogParams(raw: RawSearchParams): CatalogParams {
  const tri = one(raw.tri);
  const page = positiveInt(one(raw.page)) ?? 1;
  let min = positiveInt(one(raw.min));
  let max = positiveInt(one(raw.max));
  if (min != null && max != null && min > max) [min, max] = [max, min];
  return {
    q: one(raw.q).trim().slice(0, 80),
    min,
    max,
    promo: one(raw.promo) === "1",
    nouveau: one(raw.nouveau) === "1",
    stock: one(raw.stock) === "1",
    tri: tri in SORTS ? (tri as CatalogSort) : "recent",
    page: Math.max(1, page),
  };
}

export function toProductQuery(p: CatalogParams, categoryIds?: string[]): ProductQuery {
  return {
    q: p.q || undefined,
    min: p.min,
    max: p.max,
    promo: p.promo,
    createdSince: p.nouveau ? new Date(Date.now() - NEW_DAYS * 86_400_000).toISOString() : undefined,
    inStock: p.stock,
    sort: SORTS[p.tri].query,
    categoryIds,
    page: p.page,
    perPage: PER_PAGE,
  };
}

/** Construit une URL du catalogue en conservant les filtres courants. */
export function catalogHref(basePath: string, p: CatalogParams, overrides: Partial<CatalogParams> = {}) {
  const next = { ...p, page: 1, ...overrides };
  const sp = new URLSearchParams();
  if (next.q) sp.set("q", next.q);
  if (next.min != null) sp.set("min", String(next.min));
  if (next.max != null) sp.set("max", String(next.max));
  if (next.promo) sp.set("promo", "1");
  if (next.nouveau) sp.set("nouveau", "1");
  if (next.stock) sp.set("stock", "1");
  if (next.tri !== "recent") sp.set("tri", next.tri);
  if (next.page > 1) sp.set("page", String(next.page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
