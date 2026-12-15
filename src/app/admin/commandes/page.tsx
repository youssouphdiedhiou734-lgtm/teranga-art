import Link from "next/link";
import { Search } from "lucide-react";
import { AdminHeader, Empty, Pill, Table } from "@/components/admin/ui";
import { StatusBadge } from "@/components/orders/order-status";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, formatDate, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const metadata = { title: "Commandes" };

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const statut = typeof sp.statut === "string" && sp.statut in ORDER_STATUS_LABEL ? (sp.statut as OrderStatus) : "";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const supabase = await createClient();
  let req = supabase.from("orders").select("id,order_number,full_name,phone,city,total,status,payment_method,payment_status,delivery_method,created_at").order("created_at", { ascending: false }).limit(100);
  if (statut) req = req.eq("status", statut);
  if (q) {
    const term = q.replace(/[%,()]/g, " ");
    req = req.or(`order_number.ilike.%${term}%,full_name.ilike.%${term}%,phone.ilike.%${term}%`);
  }
  const { data: orders } = await req;

  return (
    <>
      <AdminHeader title="Commandes" description="Suivi et changement de statut. Les montants sont ceux calculés par la base." />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filtrer par statut">
        {[["", "Toutes"], ...Object.entries(ORDER_STATUS_LABEL)].map(([k, label]) => (
          <Link key={k} href={k ? `?statut=${k}` : "?"} aria-current={statut === k ? "page" : undefined} className={`rounded-full px-3.5 py-1.5 text-sm ${statut === k ? "bg-primary text-primary-ink" : "bg-surface ring-1 ring-line hover:ring-accent"}`}>
            {label}
          </Link>
        ))}
      </div>
      <form className="mb-6 max-w-md" role="search">
        {statut && <input type="hidden" name="statut" value={statut} />}
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" />
          <input name="q" defaultValue={q} placeholder="N° de commande, nom ou téléphone" aria-label="Rechercher une commande" className="field !pl-10" />
        </div>
      </form>
      {orders?.length ? (
        <Table head={["N°", "Client", "Date", "Paiement", "Total", "Statut"]}>
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3"><Link href={`/admin/commandes/${o.order_number}`} className="font-mono font-semibold hover:text-accent">{o.order_number}</Link></td>
              <td className="px-4 py-3">{o.full_name}<p className="text-xs text-ink-soft">{o.phone} · {o.city}</p></td>
              <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{formatDate(o.created_at)}</td>
              <td className="px-4 py-3">
                <span className="text-xs">{PAYMENT_METHOD_LABEL[o.payment_method as keyof typeof PAYMENT_METHOD_LABEL]}</span>
                <div>{o.payment_status === "paid" ? <Pill tone="ok">Payé</Pill> : o.payment_status === "failed" ? <Pill tone="off">Échec</Pill> : <Pill tone="warn">En attente</Pill>}</div>
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatPrice(o.total)}</td>
              <td className="px-4 py-3"><StatusBadge status={o.status as OrderStatus} /></td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty>Aucune commande{statut ? " avec ce statut" : ""}.</Empty>
      )}
    </>
  );
}
