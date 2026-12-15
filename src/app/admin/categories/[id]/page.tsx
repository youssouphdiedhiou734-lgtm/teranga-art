import { notFound } from "next/navigation";
import { Trash2 } from "lucide-react";
import { AdminHeader, Card } from "@/components/admin/ui";
import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmButton } from "@/components/admin/form-controls";
import { deleteCategory } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/data";

export const metadata = { title: "Modifier la catégorie" };

export default async function EditCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  await requireRole(["admin", "editor"]);
  const { id } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.id === id);
  if (!category) notFound();
  return (
    <>
      <AdminHeader title={category.name} back={{ href: "/admin/categories", label: "Catégories" }} />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card><CategoryForm category={category} categories={categories} /></Card>
        <Card title="Supprimer" className="h-fit">
          <p className="mb-4 text-sm text-ink-soft">Les produits et sous-catégories ne sont pas supprimés : ils se retrouvent sans catégorie.</p>
          <form action={deleteCategory}>
            <input type="hidden" name="id" value={category.id} />
            <ConfirmButton message={`Supprimer la catégorie « ${category.name} » ?`}><Trash2 size={15} /> Supprimer</ConfirmButton>
          </form>
        </Card>
      </div>
    </>
  );
}
