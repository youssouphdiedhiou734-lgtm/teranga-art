import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, KeyRound, LayoutDashboard, LogOut, Package } from "lucide-react";
import { ProfileForm } from "@/components/auth/auth-forms";
import { StatusBadge } from "@/components/orders/order-status";
import { signOut } from "@/app/actions/auth";
import { requireUser } from "@/lib/auth";
import { getMyOrders } from "@/lib/orders";
import { PAYMENT_METHOD_LABEL, formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

export default async function AccountPage() {
  const { user, profile } = await requireUser("/compte");
  const orders = await getMyOrders(user.id);
  const isStaff = profile?.role === "admin" || profile?.role === "editor";
  const firstName = profile?.full_name?.split(" ")[0];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-10 lg:px-8 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Mon compte</p>
          <h1 className="font-display mt-2 text-[clamp(2.4rem,5vw,3.6rem)] leading-tight">
            {firstName ? `Bonjour ${firstName}` : "Bonjour"}
          </h1>
          <p className="mt-2 text-ink-soft">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {isStaff && (
            <Link href="/admin" className="btn btn-primary">
              <LayoutDashboard size={16} /> Administration
            </Link>
          )}
          <form action={signOut}>
            <button type="submit" className="btn btn-outline">
              <LogOut size={16} /> Se déconnecter
            </button>
          </form>
        </div>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="commandes">
          <h2 id="commandes" className="font-display flex items-center gap-3 text-2xl">
            <Package size={22} className="text-accent" /> Mes commandes
          </h2>
          {orders.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-surface-2 p-8 text-center">
              <p className="text-ink-soft">Vous n&apos;avez pas encore passé de commande.</p>
              <Link href="/boutique" className="btn btn-accent mt-5">Découvrir la boutique</Link>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {orders.map((o) => {
                const n = o.order_items.reduce((s, i) => s + i.quantity, 0);
                return (
                  <li key={o.id}>
                    <Link href={`/commande/${o.order_number}`} className="group flex items-center gap-4 py-5">
                      <div className="flex-1">
                        <p className="flex flex-wrap items-center gap-3">
                          <span className="font-mono font-semibold tracking-wide">{o.order_number}</span>
                          <StatusBadge status={o.status} />
                        </p>
                        <p className="mt-1 text-sm text-ink-soft">
                          {formatDate(o.created_at)} · {n} article{n > 1 ? "s" : ""} · {PAYMENT_METHOD_LABEL[o.payment_method]}
                          {o.payment_status === "paid" ? " · payé" : ""}
                        </p>
                      </div>
                      <span className="font-semibold">{formatPrice(o.total)}</span>
                      <ChevronRight size={18} className="text-ink-soft transition group-hover:translate-x-1 group-hover:text-accent" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-10">
          <section aria-labelledby="profil" className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-8">
            <h2 id="profil" className="font-display text-2xl">Mes informations</h2>
            <p className="mt-1 text-sm text-ink-soft">Pré-remplies lors de vos prochaines commandes.</p>
            <div className="mt-6">
              <ProfileForm profile={profile} />
            </div>
          </section>
          <Link href="/compte/mot-de-passe" className="flex items-center gap-3 rounded-2xl px-1 text-sm font-semibold text-accent hover:underline">
            <KeyRound size={16} /> Modifier mon mot de passe
          </Link>
        </div>
      </div>
    </div>
  );
}
