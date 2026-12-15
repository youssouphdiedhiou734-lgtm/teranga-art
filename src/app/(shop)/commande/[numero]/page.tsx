import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { PaymentSimulator } from "@/components/checkout/payment-simulator";
import { StatusBadge, StatusTimeline } from "@/components/orders/order-status";
import { requireUser } from "@/lib/auth";
import { getOrderByNumber } from "@/lib/orders";
import { DELIVERY_LABEL, PAYMENT_METHOD_LABEL, formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Ma commande", robots: { index: false } };

export default async function OrderPage({ params }: PageProps<"/commande/[numero]">) {
  const { numero } = await params;
  await requireUser(`/commande/${numero}`);
  // RLS : seule la personne qui a passé la commande (ou un admin) peut la lire.
  const order = await getOrderByNumber(numero);
  if (!order) notFound();

  const mobile = order.payment_method === "wave" || order.payment_method === "orange_money";
  const awaitingPayment = mobile && order.payment_status !== "paid" && order.status !== "cancelled";
  const payment = order.payments?.[0];

  const head = awaitingPayment
    ? { icon: Clock, tone: "text-gold", title: "Commande enregistrée — paiement en attente", text: "Votre commande est réservée. Finalisez le paiement ci-dessous." }
    : order.payment_method === "cash_on_delivery" && order.status === "pending"
      ? { icon: CheckCircle2, tone: "text-primary", title: "Merci, votre commande est enregistrée !", text: "Vous paierez à la réception. Nous vous appelons pour confirmer la livraison." }
      : order.status === "cancelled"
        ? { icon: XCircle, tone: "text-accent", title: "Commande annulée", text: "Contactez-nous pour toute question." }
        : { icon: CheckCircle2, tone: "text-primary", title: "Merci, votre commande est confirmée !", text: "Nos artisans préparent vos pièces avec soin." };

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-10 lg:px-8 lg:pt-14">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: "Mon compte", href: "/compte" }, { label: `Commande ${order.order_number}` }]} />

      <header className="mt-8 flex flex-wrap items-start gap-4">
        <head.icon size={36} className={`mt-1 shrink-0 ${head.tone}`} />
        <div className="flex-1">
          <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight">{head.title}</h1>
          <p className="mt-2 text-ink-soft">{head.text}</p>
          <p className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span>
              N° <strong className="font-mono text-base tracking-wide">{order.order_number}</strong>
            </span>
            <span className="text-ink-soft">· {formatDate(order.created_at)}</span>
            <StatusBadge status={order.status} />
          </p>
        </div>
      </header>

      <div className="mt-10">
        <StatusTimeline status={order.status} />
      </div>

      {awaitingPayment && (
        <div className="mt-10">
          <PaymentSimulator orderId={order.id} method={order.payment_method as "wave" | "orange_money"} total={order.total} failed={order.payment_status === "failed"} />
        </div>
      )}

      <div className="mt-12 grid gap-10 md:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="articles">
          <h2 id="articles" className="font-display text-2xl">Articles</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {order.order_items.map((it) => (
              <li key={it.id} className="flex justify-between gap-4 py-4 text-[0.95rem]">
                <span>
                  {it.product_name} <span className="text-ink-soft">× {it.quantity}</span>
                  <span className="block text-xs text-ink-soft">Réf. {it.reference} · {formatPrice(it.unit_price)} l&apos;unité</span>
                </span>
                <span className="whitespace-nowrap font-semibold">{formatPrice(it.line_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-[0.95rem]">
            <div className="flex justify-between"><dt className="text-ink-soft">Sous-total</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Livraison</dt><dd>{order.shipping_fee ? formatPrice(order.shipping_fee) : "Gratuite"}</dd></div>
            <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="infos" className="space-y-6 text-[0.95rem]">
          <h2 id="infos" className="sr-only">Livraison et paiement</h2>
          <div className="rounded-2xl bg-surface-2 p-5">
            <p className="label">{DELIVERY_LABEL[order.delivery_method]}</p>
            <p className="font-semibold">{order.full_name}</p>
            <p>{order.phone}</p>
            {order.address && <p>{order.address}</p>}
            <p>{order.city}</p>
            {order.notes && <p className="mt-2 text-sm italic text-ink-soft">« {order.notes} »</p>}
          </div>
          <div className="rounded-2xl bg-surface-2 p-5">
            <p className="label">Paiement</p>
            <p className="font-semibold">{PAYMENT_METHOD_LABEL[order.payment_method]}</p>
            <p className="text-sm text-ink-soft">
              {order.payment_status === "paid" ? "Payé (simulation)" : order.payment_status === "failed" ? "Échec (simulation)" : order.payment_method === "cash_on_delivery" ? "À régler à la livraison" : "En attente"}
            </p>
            {payment && <p className="mt-1 font-mono text-xs text-ink-soft">Réf. {payment.reference}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/compte" className="btn btn-outline">Mes commandes</Link>
            <Link href="/boutique" className="btn btn-accent">Continuer mes achats</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
