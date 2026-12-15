"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useCart } from "./cart-context";

/** Retour visuel lors de l'ajout au panier. */
export function CartToast() {
  const { lastAdded } = useCart();
  const [visible, setVisible] = useState<typeof lastAdded>(null);

  useEffect(() => {
    if (!lastAdded) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- affichage temporaire déclenché par un ajout
    setVisible(lastAdded);
    const t = setTimeout(() => setVisible(null), 3200);
    return () => clearTimeout(t);
  }, [lastAdded]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4 sm:justify-end sm:pr-8">
      <AnimatePresence>
        {visible && (
          <motion.div
            key={visible.at}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[0_20px_50px_-20px_rgba(56,43,35,0.5)]"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-ink">
              <Check size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink-soft">Ajouté au panier</p>
              <p className="truncate text-sm font-semibold">{visible.name}</p>
            </div>
            <Link href="/panier" className="text-sm font-semibold text-accent hover:underline">
              Voir
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
