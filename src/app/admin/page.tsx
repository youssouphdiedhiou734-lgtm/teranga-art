import Link from "next/link";
import { AlertTriangle, Banknote, Clock, Mail, Package, ShoppingCart, Users } from "lucide-react";
import { AdminHeader, Card, Empty, Pill } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/form-controls";
import { StatusBadge } from "@/components/orders/order-status";
import { markMessageRead } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatPrice } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const metadata = { title: "Tableau de bord" };

type Stats = { products: number; published: number; in_stock: number; out_of_stock: number; orders: number; customers: number; revenue: number; pending_orders: number };

export default async function DashboardPage() {
  const { profile } = await requireRole(["admin", "editor"]);
  const isAdmin = profile.role === "admin";
  const supabase = await createClient();

  const [{ data: stats }, { data: lowStock }, orders, messages] = await Promise.all([
    supabase.rpc("admin_stats"),
    supabase.from("products").select("id,name,stock,reference").lte("stock", 3).order("stock").limit(6),
    isAdmin
      ? supabase.from("orders").select("id,order_number,full_name,total,status,created_at").order("created_at", { ascending: false }).limit(6)
      : Promise.resolve({ data: [] }),
    isAdmin
      ? supabase.from("contact_messages").select("id,name,email,subject,message,created_at").eq("is_read", false).order("created_at", { ascending: false }).limit(5)
      : Promise.resolve({ data: [] }),
  ]);
  const s = (stats ?? {}) as Stats;

  const tiles = [
    ...(isAdmin
      ? [
          { label: "Chiffre d'affaires", value: formatPrice(s.revenue ?? 0), hint: "hors commandes annulées", icon: Banknote, href: "/admin/commandes" },
          { label: "Commandes", value: String(s.orders ?? 0), hint: `${s.pending_orders ?? 0} en attente`, icon: ShoppingCart, href: "/admin/commandes" },
          { label: "Clients", value: String(s.customers ?? 0), hint: "comptes client", icon: Users, href: "/admin/utilisateurs" },
        ]
      : []),
    { label: "Produits", value: String(s.products ?? 0), hint: `${s.published ?? 0} publiés · ${s.out_of_stock ?? 0} épuisés`, icon: Package, href: "/admin/produits" },
  ];

  return (
    <>
      <AdminHeader title={`Bonjour ${profile.full_name?.split(" ")[0] ?? ""}`.trim()} description="Vue d'ensemble de la boutique, calculée en direct depuis la base de données." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="group rounded-2xl bg-surface p-5 ring-1 ring-line transition hover:ring-accent">
            <p className="flex items-center justify-between text-sm text-ink-soft">
              {t.label} <t.icon size={18} className="text-gold" />
            </p>
            <p className="font-display mt-3 text-3xl">{t.value}</p>
            <p className="mt-1 text-xs text-ink-soft">{t.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {isAdmin && (
          <Card title="Dernières commandes">
            {orders.data?.length ? (
              <ul className="divide-y divide-line">
                {orders.data.map((o) => (
                  <li key={o.id}>
                    <Link href={`/admin/commandes/${o.order_number}`} className="flex flex-wrap items-center gap-3 py-3 text-sm hover:text-accent">
                      <span className="font-mono font-semibold">{o.order_number}</span>
                      <span className="flex-1 text-ink-soft">{o.full_name} · {formatDate(o.created_at)}</span>
                      <StatusBadge status={o.status as OrderStatus} />
                      <span className="font-semibold">{formatPrice(o.total)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Aucune commande pour le moment.</Empty>
            )}
          </Card>
        )}

        <Card title="Stock faible (≤ 3)">
          {lowStock?.length ? (
            <ul className="divide-y divide-line text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <AlertTriangle size={16} className={p.stock === 0 ? "text-accent" : "text-gold"} />
                  <Link href={`/admin/produits/${p.id}`} className="flex-1 hover:text-accent">{p.name}</Link>
                  <Pill tone={p.stock === 0 ? "off" : "warn"}>{p.stock === 0 ? "Épuisé" : `${p.stock} restant${p.stock > 1 ? "s" : ""}`}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Tous les produits ont un stock suffisant.</Empty>
          )}
        </Card>
      </div>

      {isAdmin && (
        <Card title="Messages de contact non lus" className="mt-6">
          {messages.data?.length ? (
            <ul className="divide-y divide-line">
              {messages.data.map((m) => (
                <li key={m.id} className="flex flex-wrap items-start gap-4 py-4 text-sm">
                  <Mail size={16} className="mt-0.5 text-gold" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{m.subject || "(sans objet)"} <span className="font-normal text-ink-soft">— {m.name}, {m.email}</span></p>
                    <p className="mt-1 whitespace-pre-line text-ink-soft">{m.message}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft"><Clock size={12} /> {formatDate(m.created_at)}</p>
                  </div>
                  <form action={markMessageRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <ActionButton>Marquer comme lu</ActionButton>
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Aucun nouveau message.</Empty>
          )}
        </Card>
      )}
    </>
  );
}
