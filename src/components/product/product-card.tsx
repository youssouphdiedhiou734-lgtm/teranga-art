"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Plus } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { discountPercent, formatPrice, imageUrl } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { add } = useCart();
  const reduce = useReducedMotion();
  const [added, setAdded] = useState(false);
  const imgs = product.product_images ?? [];
  const main = imgs[0]?.url;
  const second = imgs[1]?.url;
  const off = discountPercent(product.price, product.compare_at_price);
  const soldOut = product.stock <= 0;

  function handleAdd() {
    add({ id: product.id, slug: product.slug, name: product.name, price: product.price, image: main ?? null, stock: product.stock });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <motion.article
      className="group relative flex flex-col"
      whileHover={reduce ? undefined : { y: -4 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={`/produit/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2">
        <Image
          src={imageUrl(main, 700)}
          alt={imgs[0]?.alt ?? product.name}
          fill
          priority={priority}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.04] ${second ? "group-hover:opacity-0" : ""}`}
        />
        {second && (
          <Image
            src={imageUrl(second, 700)}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[0.68rem] font-bold text-accent-ink">-{off}%</span>
          )}
          {soldOut && (
            <span className="rounded-full bg-[#382b23]/85 px-2.5 py-1 text-[0.68rem] font-semibold text-[#f7f3ea]">Épuisé</span>
          )}
        </div>
      </Link>

      {!soldOut && (
        <button
          onClick={handleAdd}
          aria-label={`Ajouter ${product.name} au panier`}
          className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-surface/95 text-ink shadow-sm transition-all duration-300 hover:bg-accent hover:text-accent-ink sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
        >
          {added ? <Check size={18} /> : <Plus size={18} />}
        </button>
      )}

      <div className="mt-4 flex flex-1 flex-col">
        {product.category && <p className="text-[0.7rem] uppercase tracking-[0.18em] text-ink-soft">{product.category.name}</p>}
        <h3 className="font-display mt-1 text-[1.15rem] leading-snug">
          <Link href={`/produit/${product.slug}`} className="hover:text-accent">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-baseline gap-2 text-[0.95rem]">
          <span className="font-semibold">{formatPrice(product.price)}</span>
          {off > 0 && <s className="text-sm text-ink-soft">{formatPrice(product.compare_at_price!)}</s>}
        </p>
      </div>
    </motion.article>
  );
}
