import { AdminHeader, Card } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { requireRole } from "@/lib/auth";
import { getCategories } from "@/lib/data";

export const metadata = { title: "Nouveau produit" };

export default async function NewProductPage() {
  await requireRole(["admin", "editor"]);
  const categories = await getCategories();
  return (
    <>
      <AdminHeader title="Nouveau produit" description="Renseignez le produit et ajoutez ses photos ; d'autres photos pourront être ajoutées ensuite." back={{ href: "/admin/produits", label: "Produits" }} />
      <Card className="max-w-3xl">
        <ProductForm categories={categories} />
      </Card>
    </>
  );
}
