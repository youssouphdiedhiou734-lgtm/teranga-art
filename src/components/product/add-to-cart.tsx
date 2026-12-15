"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";

type Props = { id: string; slug: string; name: string; price: number; image: string | null; stock: number };

export function AddToCart(product: Props) {
  const { add, items, ready } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.id === product.id)?.quantity ?? 0;
  const available = Math.max(0, product.stock - inCart);

  if (product.stock <= 0) {
    return (
      <button type="button" disabled className="btn btn-primary w-full !justify-center">
        Épuisé
      </button>
    );
  }

  function handleAdd() {
    add(product, qty);
    setAdded(true);
    setQty(1);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center rounded-full border border-line" role="group" aria-label="Quantité">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="Diminuer la quantité"
            className="grid h-12 w-11 place-items-center rounded-l-full hover:bg-surface-2 disabled:opacity-40"
          >
            <Minus size={16} />
          </button>
          <output aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
            {qty}
          </output>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(Math.max(1, available), q + 1))}
            disabled={qty >= available}
            aria-label="Augmenter la quantité"
            className="grid h-12 w-11 place-items-center rounded-r-full hover:bg-surface-2 disabled:opacity-40"
          >
            <Plus size={16} />
          </button>
        </div>
        <button type="button" onClick={handleAdd} disabled={!ready || available <= 0} className="btn btn-accent min-w-[12rem] flex-1 !justify-center whitespace-nowrap">
          {added ? <Check size={18} /> : <ShoppingBag size={18} />}
          {added ? "Ajouté au panier" : "Ajouter au panier"}
        </button>
      </div>
      {inCart > 0 && (
        <p className="text-sm text-ink-soft">
          {inCart} déjà dans votre panier{available <= 0 ? " — stock maximum atteint" : ""}.{" "}
          <Link href="/panier" className="font-semibold text-accent hover:underline">
            Voir le panier
          </Link>
        </p>
      )}
    </div>
  );
}
