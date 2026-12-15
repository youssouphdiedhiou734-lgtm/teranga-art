import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };

export default async function CheckoutPage() {
  const [{ user, profile }, { shipping }] = await Promise.all([requireUser("/commande"), getSettings()]);
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 lg:px-8 lg:pt-14">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Panier", href: "/panier" }, { label: "Commande" }]} />
      <h1 className="font-display mt-8 text-[clamp(2.4rem,5vw,3.6rem)] leading-tight">Finaliser la commande</h1>
      <CheckoutForm
        profile={profile}
        email={user.email ?? ""}
        homeFee={shipping.home_fee}
        freeFrom={shipping.free_from}
        pickupAddress={shipping.pickup_address}
      />
    </div>
  );
}
