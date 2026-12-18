import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { getCategories, getFooterPages, getProducts } from "@/lib/data";

const STATIC_PAGES = ["", "/boutique", "/a-propos", "/contact", "/faq", "/livraison", "/cgv", "/mentions-legales", "/confidentialite", "/plan-du-site"];

/** Plan du site pour les moteurs de recherche : pages fixes, catégories, produits publiés et pages CMS publiées. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.siteUrl.replace(/\/$/, "");
  const [categories, { products }, pages] = await Promise.all([getCategories(), getProducts({ perPage: 1000 }), getFooterPages()]);
  return [
    ...STATIC_PAGES.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...categories.map((c) => ({ url: `${base}/categorie/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${base}/produit/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...pages.map((p) => ({ url: `${base}/p/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
