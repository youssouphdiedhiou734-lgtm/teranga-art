import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HandHeart, Info, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { Breadcrumbs, type Crumb } from "@/components/catalog/breadcrumbs";
import { AddToCart } from "@/components/product/add-to-cart";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { Reveal } from "@/components/reveal";
import { getCategories, getProductBySlug, getProducts, getSettings } from "@/lib/data";
import { discountPercent, formatPrice, imageUrl } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Produit introuvable" };
  const description = product.description.split("\n")[0].slice(0, 160);
  const image = product.product_images?.[0]?.url;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: image ? [imageUrl(image, 1200)] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/produit/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categories, settings, related] = await Promise.all([
    getCategories(),
    getSettings(),
    product.category_id ? getProducts({ categoryIds: [product.category_id], perPage: 5 }) : Promise.resolve({ products: [] }),
  ]);
  const others = related.products.filter((p) => p.id !== product.id).slice(0, 4);

  const category = categories.find((c) => c.id === product.category_id);
  const parent = category?.parent_id ? categories.find((c) => c.id === category.parent_id) : undefined;
  const crumbs: Crumb[] = [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/boutique" },
  ];
  if (parent) crumbs.push({ label: parent.name, href: `/categorie/${parent.slug}` });
  if (category) crumbs.push({ label: category.name, href: `/categorie/${category.slug}` });
  crumbs.push({ label: product.name });

  const images = product.product_images ?? [];
  const off = discountPercent(product.price, product.compare_at_price);
  const lowStock = product.stock > 0 && product.stock <= 3;
  const paragraphs = product.description
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p && !/^Produit de démonstration/i.test(p));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 lg:px-8 lg:pt-14">
      <Breadcrumbs items={crumbs} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-12 xl:grid-cols-[1.1fr_0.9fr] xl:gap-16">
        <ProductGallery
          images={images}
          name={product.name}
          badge={
            off > 0 ? <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-ink">-{off}%</span> : undefined
          }
        />

        <div className="lg:sticky lg:top-28 lg:self-start">
          {category && <p className="eyebrow">{category.name}</p>}
          <h1 className="font-display mt-2 text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.05]">{product.name}</h1>
          <p className="mt-2 text-sm text-ink-soft">Réf. {product.reference}</p>

          <p className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold">{formatPrice(product.price)}</span>
            {off > 0 && (
              <>
                <s className="text-lg text-ink-soft">{formatPrice(product.compare_at_price!)}</s>
                <span className="text-sm font-semibold text-accent">Économisez {formatPrice(product.compare_at_price! - product.price)}</span>
              </>
            )}
          </p>

          <p className={`mt-3 flex items-center gap-2 text-sm ${product.stock > 0 ? "text-ink" : "text-accent"}`}>
            <span className={`h-2 w-2 rounded-full ${product.stock > 0 ? (lowStock ? "bg-gold" : "bg-primary") : "bg-accent"}`} aria-hidden />
            {product.stock <= 0 ? "Épuisé pour le moment" : lowStock ? `Plus que ${product.stock} en stock` : "En stock"}
          </p>

          <div className="mt-8">
            <AddToCart
              id={product.id}
              slug={product.slug}
              name={product.name}
              price={product.price}
              image={images[0]?.url ?? null}
              stock={product.stock}
            />
          </div>

          <div className="prose-ta mt-10 border-t border-line pt-8 text-[0.98rem]">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {product.is_demo && (
            <p className="mt-2 flex items-start gap-2 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
              <Info size={16} className="mt-0.5 shrink-0" />
              Produit de démonstration : nom, prix, stock et description sont fictifs.
            </p>
          )}

          <ul className="mt-8 grid gap-4 border-t border-line pt-8 text-sm sm:grid-cols-2">
            <li className="flex gap-3">
              <Truck size={20} className="shrink-0 text-accent" />
              <span>
                Livraison à domicile {formatPrice(settings.shipping.home_fee)}, offerte dès {formatPrice(settings.shipping.free_from)}.
              </span>
            </li>
            <li className="flex gap-3">
              <PackageCheck size={20} className="shrink-0 text-accent" />
              <span>Retrait gratuit sur place : {settings.shipping.pickup_address}.</span>
            </li>
            <li className="flex gap-3">
              <ShieldCheck size={20} className="shrink-0 text-accent" />
              <span>Paiement Wave, Orange Money (simulation) ou à la livraison.</span>
            </li>
            <li className="flex gap-3">
              <HandHeart size={20} className="shrink-0 text-accent" />
              <span>Pièce faite main : de légères variations font son caractère.</span>
            </li>
          </ul>
        </div>
      </div>

      {others.length > 0 && (
        <section className="mt-24" aria-labelledby="similaires">
          <Reveal>
            <p className="eyebrow">Dans la même famille</p>
            <h2 id="similaires" className="font-display mt-2 text-[clamp(1.8rem,3.5vw,2.6rem)]">
              Vous aimerez aussi
            </h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {others.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
