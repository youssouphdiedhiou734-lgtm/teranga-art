import Link from "next/link";
import { CornerDownRight, Pencil } from "lucide-react";
import { AdminHeader, Card, Notice } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/category-form";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getCategories } from "@/lib/data";

export const metadata = { title: "Catégories" };

export default async function AdminCategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  await requireRole(["admin", "editor"]);
  const sp = await searchParams;
  const supabase = await createClient();
  const [categories, { data: counts }] = await Promise.all([getCategories(), supabase.from("products").select("category_id")]);
  const count = (id: string) => (counts ?? []).filter((p) => p.category_id === id).length;
  const parents = categories.filter((c) => !c.parent_id);

  return (
    <>
      <AdminHeader title="Catégories" description={`${parents.length} catégories principales · ${categories.length - parents.length} sous-catégories`} />
      {sp.supprime && <Notice>Catégorie supprimée. Ses produits et sous-catégories ont été conservés, sans catégorie.</Notice>}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card title="Arborescence">
          <ul className="divide-y divide-line">
            {parents.map((p) => (
              <li key={p.id} className="py-3">
                <Row id={p.id} name={p.name} slug={p.slug} n={count(p.id)} />
                <ul className="mt-1 space-y-1 pl-6">
                  {categories
                    .filter((c) => c.parent_id === p.id)
                    .map((c) => (
                      <li key={c.id} className="flex items-center gap-2">
                        <CornerDownRight size={14} className="text-ink-soft" />
                        <div className="flex-1"><Row id={c.id} name={c.name} slug={c.slug} n={count(c.id)} small /></div>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Nouvelle catégorie" className="h-fit">
          <CategoryForm categories={categories} />
        </Card>
      </div>
    </>
  );
}

function Row({ id, name, slug, n, small }: { id: string; name: string; slug: string; n: number; small?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`flex-1 ${small ? "text-sm" : "font-semibold"}`}>
        {name} <span className="font-mono text-xs font-normal text-ink-soft">/{slug}</span>
      </span>
      <span className="text-xs text-ink-soft">{n} produit{n > 1 ? "s" : ""}</span>
      <Link href={`/admin/categories/${id}`} aria-label={`Modifier ${name}`} className="grid h-8 w-8 place-items-center rounded-full hover:bg-surface-2 hover:text-accent">
        <Pencil size={14} />
      </Link>
    </div>
  );
}
