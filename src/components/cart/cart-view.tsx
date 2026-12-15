"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { getCartProducts } from "@/app/actions/shop";
import { formatPrice, imageUrl } from "@/lib/format";

export function CartView({ homeFee, freeFrom }: { homeFee: number; freeFrom: number }) {
  const { items, ready, subtotal, count, update, remove, sync } = useCart();
  const reduce = useReducedMotion();
  const [notice, setNotice] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const synced = useRef(false);

  // Au chargement : relit prix et stocks en base et ajuste le panier.
  useEffect(() => {
    if (!ready || synced.current) return;
    synced.current = true;
    if (items.length === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- rien à vérifier
      setChecking(false);
      return;
    }
    getCartProducts(items.map((i) => i.id))
      .then((fresh) => {
        const changes: string[] = [];
        for (const i of items) {
          const f = fresh.find((p) => p.id === i.id);
          if (!f || f.stock <= 0) changes.push(`« ${i.name} » n'est plus disponible et a été retiré.`);
          else if (f.price !== i.price) changes.push(`Le prix de « ${i.name} » a changé : ${formatPrice(f.price)}.`);
          else if (f.stock < i.quantity) changes.push(`Quantité de « ${i.name} » ramenée à ${f.stock} (stock disponible).`);
        }
        sync(fresh);
        if (changes.length) setNotice(changes.join(" "));
      })
      .finally(() => setChecking(false));
  }, [ready, items, sync]);

  if (!ready) return <div className="h-64" aria-busy />;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-surface-2 text-ink-soft">
          <ShoppingBag size={26} />
        </span>
        <p className="font-display mt-6 text-3xl">Votre panier est vide.</p>
        <p className="mt-3 text-ink-soft">Laissez-vous inspirer par nos pièces faites main.</p>
        <Link href="/boutique" className="btn btn-accent mt-8">
          Découvrir la boutique <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const remaining = freeFrom - subtotal;

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <section aria-label="Articles du panier">
        {notice && (
          <p role="status" className="mb-6 flex gap-3 rounded-xl border border-gold/50 bg-surface-2 px-4 py-3 text-sm">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-gold" /> {notice}
          </p>
        )}
        <ul className="divide-y divide-line border-y border-line">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.li
                key={item.id}
                layout={!reduce}
                exit={reduce ? undefined : { opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex gap-4 py-6 sm:gap-6"
              >
                <Link href={`/produit/${item.slug}`} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-2 sm:h-32 sm:w-28">
                  <Image src={imageUrl(item.image, 300)} alt={item.name} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/produit/${item.slug}`} className="font-display text-lg leading-snug hover:text-accent sm:text-xl">
                      {item.name}
                    </Link>
                    <p className="whitespace-nowrap font-semibold">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">{formatPrice(item.price)} l&apos;unité</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex items-center rounded-full border border-line" role="group" aria-label={`Quantité de ${item.name}`}>
                      <button
                        type="button"
                        onClick={() => update(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Diminuer"
                        className="grid h-9 w-9 place-items-center rounded-l-full hover:bg-surface-2 disabled:opacity-40"
                      >
                        <Minus size={14} />
                      </button>
                      <output className="w-8 text-center text-sm font-semibold tabular-nums">{item.quantity}</output>
                      <button
                        type="button"
                        onClick={() => update(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        aria-label="Augmenter"
                        className="grid h-9 w-9 place-items-center rounded-r-full hover:bg-surface-2 disabled:opacity-40"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-accent"
                    >
                      <Trash2 size={15} /> Retirer
                    </button>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <Link href="/boutique" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
          ← Continuer mes achats
        </Link>
      </section>

      <aside className="h-fit rounded-3xl bg-surface p-6 shadow-[0_1px_0_var(--line)] ring-1 ring-line lg:sticky lg:top-28 sm:p-8">
        <h2 className="font-display text-2xl">Récapitulatif</h2>
        <dl className="mt-6 space-y-3 text-[0.95rem]">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Sous-total ({count} article{count > 1 ? "s" : ""})</dt>
            <dd className="font-semibold">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">Livraison à domicile</dt>
            <dd>{remaining <= 0 ? "Offerte" : formatPrice(homeFee)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-soft">Retrait sur place</dt>
            <dd>Gratuit</dd>
          </div>
        </dl>
        {remaining > 0 && (
          <div className="mt-5">
            <p className="text-sm text-ink-soft">
              Plus que <strong className="text-ink">{formatPrice(remaining)}</strong> pour la livraison offerte.
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, (subtotal / freeFrom) * 100)}%` }} />
            </div>
          </div>
        )}
        <p className="mt-6 border-t border-line pt-4 text-xs text-ink-soft">
          Le total définitif (prix et frais de livraison) est recalculé par nos serveurs à la validation de la commande.
        </p>
        <Link
          href="/commande"
          aria-disabled={checking}
          className={`btn btn-accent mt-6 w-full ${checking ? "pointer-events-none opacity-60" : ""}`}
        >
          {checking ? "Vérification des stocks…" : "Passer la commande"} {!checking && <ArrowRight size={16} />}
        </Link>
      </aside>
    </div>
  );
}
