"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Ligne du panier. Le prix est indicatif : il est recalculé côté serveur lors de la commande. */
export type CartItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  lastAdded: { name: string; at: number } | null;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  update: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  /** Remplace les lignes par leurs données fraîches (prix, stock) lues en base. */
  sync: (fresh: Omit<CartItem, "quantity">[]) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "teranga-art-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartContextValue["lastAdded"]>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydratation depuis le stockage local
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* stockage indisponible */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback<CartContextValue["add"]>((item, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, ...item, quantity: Math.min(i.quantity + quantity, item.stock) } : i,
        );
      }
      return [...prev, { ...item, quantity: Math.min(quantity, item.stock) }];
    });
    setLastAdded({ name: item.name, at: Date.now() });
  }, []);

  const update = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock || 1)) } : i)),
    );
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const sync = useCallback<CartContextValue["sync"]>((fresh) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        const f = fresh.find((p) => p.id === i.id);
        if (!f || f.stock <= 0) return []; // retiré de la vente ou épuisé
        return [{ ...i, ...f, quantity: Math.min(i.quantity, f.stock) }];
      }),
    );
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      lastAdded,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.quantity * i.price, 0),
      add,
      update,
      remove,
      clear,
      sync,
    }),
    [items, ready, lastAdded, add, update, remove, clear, sync],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans CartProvider");
  return ctx;
}
