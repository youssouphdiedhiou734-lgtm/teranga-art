import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { CartView } from "@/components/cart/cart-view";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Panier", robots: { index: false } };

export default async function CartPage() {
  const { shipping } = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 lg:px-8 lg:pt-14">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Panier" }]} />
      <h1 className="font-display mt-8 text-[clamp(2.4rem,5vw,3.6rem)] leading-tight">Votre panier</h1>
      <CartView homeFee={shipping.home_fee} freeFrom={shipping.free_from} />
    </div>
  );
}
