import { notFound } from "next/navigation";
import { AdminHeader, Card, Pill } from "@/components/admin/ui";
import { OrderStatusForm } from "@/components/admin/admin-small-forms";
import { StatusBadge, StatusTimeline } from "@/components/orders/order-status";
import { requireRole } from "@/lib/auth";
import { getOrderByNumber } from "@/lib/orders";
import { DELIVERY_LABEL, PAYMENT_METHOD_LABEL, formatDate, formatPrice } from "@/lib/format";

export const metadata = { title: "Commande" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/commandes/[numero]">) {
  await requireRole(["admin"]);
  const { numero } = await params;
  const order = await getOrderByNumber(numero);
  if (!order) notFound();
  const payment = order.payments?.[0];

  return (
    <>
      <AdminHeader title={`Commande ${order.order_number}`} description={`Passée le ${formatDate(order.created_at)}`} back={{ href: "/admin/commandes", label: "Commandes" }} actions={<StatusBadge status={order.status} />} />
      <Card className="mb-6"><StatusTimeline status={order.status} /></Card>
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Articles">
          <ul className="divide-y divide-line text-sm">
            {order.order_items.map((it) => (
              <li key={it.id} className="flex justify-between gap-4 py-3">
                <span>{it.product_name} <span className="text-ink-soft">× {it.quantity}</span><span className="block font-mono text-xs text-ink-soft">{it.reference} · {formatPrice(it.unit_price)}</span></span>
                <span className="font-semibold">{formatPrice(it.line_total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-soft">Sous-total</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-soft">Livraison</dt><dd>{order.shipping_fee ? formatPrice(order.shipping_fee) : "Gratuite"}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </Card>
        <div className="space-y-6">
          <Card title="Traitement"><OrderStatusForm id={order.id} status={order.status} /></Card>
          <Card title="Client et livraison">
            <p className="label">{DELIVERY_LABEL[order.delivery_method]}</p>
            <p className="font-semibold">{order.full_name}</p>
            <p className="text-sm">{order.phone}</p>
            {order.address && <p className="text-sm">{order.address}</p>}
            <p className="text-sm">{order.city}</p>
            {order.notes && <p className="mt-2 text-sm italic text-ink-soft">« {order.notes} »</p>}
          </Card>
          <Card title="Paiement">
            <p className="text-sm font-semibold">{PAYMENT_METHOD_LABEL[order.payment_method]}</p>
            <p className="mt-1">{order.payment_status === "paid" ? <Pill tone="ok">Payé (simulation)</Pill> : order.payment_status === "failed" ? <Pill tone="off">Échec (simulation)</Pill> : <Pill tone="warn">En attente</Pill>}</p>
            {payment && <p className="mt-2 font-mono text-xs text-ink-soft">Réf. {payment.reference}</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
