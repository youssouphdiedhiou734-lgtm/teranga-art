import type { OrderStatus } from "./types";

export function formatPrice(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value).replace(/ | /g, " ") + " FCFA";
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export function discountPercent(price: number, compareAt: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
};

export const PAYMENT_METHOD_LABEL = {
  wave: "Wave (simulation)",
  orange_money: "Orange Money (simulation)",
  cash_on_delivery: "Paiement à la livraison",
} as const;

export const DELIVERY_LABEL = { home: "Livraison à domicile", pickup: "Retrait sur place" } as const;

export function imageUrl(url: string | undefined | null, width = 900) {
  if (!url) return "/placeholder.svg";
  if (url.startsWith("https://images.unsplash.com/")) {
    return `${url}?auto=format&fit=crop&w=${width}&q=80`;
  }
  return url;
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
