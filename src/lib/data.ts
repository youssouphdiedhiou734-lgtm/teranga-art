import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { Category, Extension, Page, Product } from "@/lib/types";

export const PRODUCT_SELECT =
  "id,name,slug,reference,description,price,compare_at_price,stock,category_id,is_published,is_featured,is_demo,created_at,product_images(id,url,alt,position),category:categories(id,name,slug,parent_id)";

export type SiteSettings = {
  theme: { active: string };
  shipping: { home_fee: number; free_from: number; pickup_address: string };
  announcement: { text: string; enabled: boolean };
  contact: { email: string; phone: string; address: string; whatsapp: string };
};

const DEFAULT_SETTINGS: SiteSettings = {
  theme: { active: "foret" },
  shipping: { home_fee: 2500, free_from: 75000, pickup_address: "Ziguinchor" },
  announcement: { text: "", enabled: false },
  contact: { email: "", phone: "", address: "Ziguinchor, Sénégal", whatsapp: "" },
};

function sortImages<T extends Product>(p: T): T {
  return { ...p, product_images: [...(p.product_images ?? [])].sort((a, b) => a.position - b.position) };
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  if (!isSupabaseConfigured) return DEFAULT_SETTINGS;
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key,value");
  const out = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const row of data ?? []) out[row.key] = { ...(out[row.key] as object), ...(row.value as object) };
  return out as SiteSettings;
});

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id,name,slug,description,image_url,parent_id,position")
    .order("position")
    .order("name");
  return data ?? [];
});

export async function getCategoryTree() {
  const all = await getCategories();
  return all
    .filter((c) => !c.parent_id)
    .map((c) => ({ ...c, children: all.filter((s) => s.parent_id === c.id) }));
}

export type ProductQuery = {
  q?: string;
  categoryIds?: string[];
  min?: number;
  max?: number;
  sort?: "recent" | "price_asc" | "price_desc" | "name";
  promo?: boolean;
  /** Date ISO : seuls les produits ajoutés depuis cette date. */
  createdSince?: string;
  featured?: boolean;
  inStock?: boolean;
  page?: number;
  perPage?: number;
};

export async function getProducts(query: ProductQuery = {}) {
  if (!isSupabaseConfigured) return { products: [] as Product[], total: 0 };
  const supabase = await createClient();
  const perPage = query.perPage ?? 12;
  const page = Math.max(1, query.page ?? 1);
  let req = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .eq("is_published", true);

  if (query.q) {
    const term = query.q.replace(/[%,()]/g, " ").trim();
    if (term) req = req.or(`name.ilike.%${term}%,description.ilike.%${term}%,reference.ilike.%${term}%`);
  }
  if (query.categoryIds?.length) req = req.in("category_id", query.categoryIds);
  if (query.min != null) req = req.gte("price", query.min);
  if (query.max != null) req = req.lte("price", query.max);
  if (query.promo) req = req.not("compare_at_price", "is", null);
  if (query.createdSince) req = req.gte("created_at", query.createdSince);
  if (query.featured) req = req.eq("is_featured", true);
  if (query.inStock) req = req.gt("stock", 0);

  switch (query.sort) {
    case "price_asc": req = req.order("price", { ascending: true }); break;
    case "price_desc": req = req.order("price", { ascending: false }); break;
    case "name": req = req.order("name", { ascending: true }); break;
    default: req = req.order("created_at", { ascending: false });
  }
  req = req.range((page - 1) * perPage, page * perPage - 1);

  const { data, count, error } = await req;
  if (error) console.error("getProducts", error.message);
  return { products: ((data ?? []) as unknown as Product[]).map(sortImages), total: count ?? 0 };
}

export const getProductBySlug = cache(async (slug: string) => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data ? sortImages(data as unknown as Product) : null;
});

export const getFooterPages = cache(async (): Promise<Pick<Page, "title" | "slug">[]> => {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("pages")
    .select("title,slug")
    .eq("is_published", true)
    .eq("show_in_footer", true)
    .order("created_at");
  return data ?? [];
});

export const getActiveExtensions = cache(async (): Promise<Set<string>> => {
  if (!isSupabaseConfigured) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("extensions").select("slug").eq("is_installed", true).eq("is_active", true);
  return new Set((data ?? []).map((e: Pick<Extension, "slug">) => e.slug));
});

/** Ids d'une catégorie et de ses sous-catégories. */
export async function categoryWithDescendants(categoryId: string) {
  const all = await getCategories();
  const ids = [categoryId];
  for (let i = 0; i < ids.length; i++) {
    for (const c of all) if (c.parent_id === ids[i]) ids.push(c.id);
  }
  return ids;
}
