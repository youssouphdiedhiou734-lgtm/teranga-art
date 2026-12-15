import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Plus, Search } from "lucide-react";
import { AdminHeader, Empty, Notice, Pill, Table } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/form-controls";
import { toggleProductPublished } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/data";
import { formatPrice, imageUrl } from "@/lib/format";

export const metadata = { title: "Produits" };
const PER_PAGE = 20;

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/produits">) {
  await requireRole(["admin", "editor"]);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const etat = typeof sp.etat === "string" ? sp.etat : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const supabase = await createClient();
  let req = supabase
    .from("products")
    .select("id,name,reference,price,compare_at_price,stock,is_published,is_featured,is_demo,category:categories(name),product_images(url,position)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
  if (q) {
    const term = q.replace(/[%,()]/g, " ");
    req = req.or(`name.ilike.%${term}%,reference.ilike.%${term}%`);
  }
  if (cat) req = req.eq("category_id", cat);
  if (etat === "brouillon") req = req.eq("is_published", false);
  if (etat === "epuise") req = req.eq("stock", 0);
  const [{ data: products, count }, categories] = await Promise.all([req, getCategories()]);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER_PAGE));
  const qs = (p: number) => `?${new URLSearchParams({ ...(q && { q }), ...(cat && { cat }), ...(etat && { etat }), page: String(p) })}`;

  return (
    <>
      <AdminHeader
        title="Produits"
        description={`${count ?? 0} produit${(count ?? 0) > 1 ? "s" : ""}`}
        actions={
          <Link href="/admin/produits/nouveau" className="btn btn-accent">
            <Plus size={16} /> Nouveau produit
          </Link>
        }
      />
      {sp.supprime && <Notice>Produit supprimé.</Notice>}

      <form className="mb-6 flex flex-wrap gap-3" role="search">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input name="q" defaultValue={q} placeholder="Nom ou référence" aria-label="Rechercher un produit" className="field !pl-10" />
        </div>
        <select name="cat" defaultValue={cat} aria-label="Catégorie" className="field !w-auto">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.parent_id ? "— " : ""}{c.name}</option>
          ))}
        </select>
        <select name="etat" defaultValue={etat} aria-label="État" className="field !w-auto">
          <option value="">Tous les états</option>
          <option value="brouillon">Non publiés</option>
          <option value="epuise">Épuisés</option>
        </select>
        <button className="btn btn-primary">Filtrer</button>
      </form>

      {products?.length ? (
        <Table head={["", "Produit", "Catégorie", "Prix", "Stock", "État", ""]}>
          {products.map((p) => {
            const img = [...(p.product_images ?? [])].sort((a, b) => a.position - b.position)[0];
            const category = p.category as unknown as { name: string } | null;
            return (
              <tr key={p.id} className="align-middle">
                <td className="w-16 px-4 py-3">
                  <span className="relative block h-12 w-10 overflow-hidden rounded-lg bg-surface-2">
                    {img && <Image src={imageUrl(img.url, 120)} alt="" fill sizes="40px" className="object-cover" />}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/produits/${p.id}`} className="font-semibold hover:text-accent">{p.name}</Link>
                  <p className="font-mono text-xs text-ink-soft">{p.reference}</p>
                </td>
                <td className="px-4 py-3 text-ink-soft">{category?.name ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  {formatPrice(p.price)}
                  {p.compare_at_price && <s className="block text-xs text-ink-soft">{formatPrice(p.compare_at_price)}</s>}
                </td>
                <td className="px-4 py-3">{p.stock === 0 ? <Pill tone="off">Épuisé</Pill> : p.stock <= 3 ? <Pill tone="warn">{p.stock}</Pill> : p.stock}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.is_published ? <Pill tone="ok">Publié</Pill> : <Pill tone="off">Brouillon</Pill>}
                    {p.is_featured && <Pill>Vedette</Pill>}
                    {p.is_demo && <Pill tone="warn">Démo</Pill>}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <form action={toggleProductPublished} className="inline">
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="value" value={String(!p.is_published)} />
                    <ActionButton className="btn btn-outline !px-3 !py-1.5 text-xs">
                      {p.is_published ? <EyeOff size={14} /> : <Eye size={14} />} {p.is_published ? "Dépublier" : "Publier"}
                    </ActionButton>
                  </form>
                </td>
              </tr>
            );
          })}
        </Table>
      ) : (
        <Empty>Aucun produit ne correspond.</Empty>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex justify-center gap-1.5">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={qs(n)} aria-current={n === page ? "page" : undefined} className={`grid h-9 min-w-9 place-items-center rounded-full px-3 text-sm ${n === page ? "bg-primary text-primary-ink" : "hover:bg-surface-2"}`}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
