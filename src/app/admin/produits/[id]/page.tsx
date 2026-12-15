import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Star, Trash2 } from "lucide-react";
import { AdminHeader, Card, Empty, Notice } from "@/components/admin/ui";
import { ActionButton, ConfirmButton } from "@/components/admin/form-controls";
import { ImageUploadForm } from "@/components/admin/image-upload-form";
import { ProductForm } from "@/components/admin/product-form";
import { deleteProduct, deleteProductImage, makeImagePrimary } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PRODUCT_SELECT, getCategories } from "@/lib/data";
import { imageUrl } from "@/lib/format";
import type { Product } from "@/lib/types";

export const metadata = { title: "Modifier le produit" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/produits/[id]">) {
  await requireRole(["admin", "editor"]);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const [{ data }, categories] = await Promise.all([supabase.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle(), getCategories()]);
  if (!data) notFound();
  const product = data as unknown as Product;
  const images = [...(product.product_images ?? [])].sort((a, b) => a.position - b.position);

  return (
    <>
      <AdminHeader
        title={product.name}
        description={`Réf. ${product.reference}`}
        back={{ href: "/admin/produits", label: "Produits" }}
        actions={
          product.is_published ? (
            <Link href={`/produit/${product.slug}`} target="_blank" className="btn btn-outline">
              <ExternalLink size={15} /> Voir dans la boutique
            </Link>
          ) : undefined
        }
      />
      {sp.cree && (
        <Notice>
          {Number(sp.photos) > 0
            ? `Produit créé avec ${sp.photos} photo${Number(sp.photos) > 1 ? "s" : ""}.`
            : "Produit créé, sans photo : ajoutez-en ci-contre (la boutique affiche sinon une image neutre)."}
        </Notice>
      )}
      {sp.echecs && <Notice tone="error">{sp.echecs} photo(s) n&apos;ont pas pu être envoyées : ajoutez-les à nouveau ci-contre.</Notice>}
      {sp.erreur && <Notice tone="error">Suppression impossible.</Notice>}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card title="Informations">
          <ProductForm product={product} categories={categories} />
        </Card>

        <div className="space-y-6">
          <Card title={`Photos (${images.length})`}>
            {images.length ? (
              <ul className="grid grid-cols-2 gap-3">
                {images.map((img, i) => (
                  <li key={img.id} className="overflow-hidden rounded-xl ring-1 ring-line">
                    <span className="relative block aspect-[4/5] bg-surface-2">
                      <Image src={imageUrl(img.url, 400)} alt={img.alt ?? ""} fill sizes="200px" className="object-cover" />
                      {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[0.65rem] font-bold text-primary-ink">Principale</span>}
                    </span>
                    <div className="flex gap-1 p-2">
                      {i > 0 && (
                        <form action={makeImagePrimary} className="flex-1">
                          <input type="hidden" name="id" value={img.id} />
                          <ActionButton className="btn btn-outline w-full !px-2 !py-1.5 text-xs"><Star size={13} /> Principale</ActionButton>
                        </form>
                      )}
                      <form action={deleteProductImage} className={i === 0 ? "flex-1" : ""}>
                        <input type="hidden" name="id" value={img.id} />
                        <ConfirmButton message="Supprimer cette photo ?" className="btn btn-outline w-full !px-2 !py-1.5 text-xs !text-accent">
                          <Trash2 size={13} /> <span className="sr-only sm:not-sr-only">Supprimer</span>
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Aucune photo : la boutique affiche une image neutre.</Empty>
            )}
            <div className="mt-6 border-t border-line pt-6">
              <ImageUploadForm productId={product.id} />
            </div>
          </Card>

          <Card title="Zone sensible">
            <p className="mb-4 text-sm text-ink-soft">La suppression est définitive. Les commandes passées conservent le nom et le prix du produit.</p>
            <form action={deleteProduct}>
              <input type="hidden" name="id" value={product.id} />
              <ConfirmButton message={`Supprimer définitivement « ${product.name} » ?`}>
                <Trash2 size={15} /> Supprimer le produit
              </ConfirmButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
