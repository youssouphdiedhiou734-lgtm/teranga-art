import { Check, X } from "lucide-react";
import { ORDER_STATUS_LABEL } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const STEPS: OrderStatus[] = ["pending", "confirmed", "preparing", "shipped", "delivered"];

const BADGE: Record<OrderStatus, string> = {
  pending: "bg-gold/15 text-ink",
  confirmed: "bg-primary/12 text-primary",
  preparing: "bg-primary/12 text-primary",
  shipped: "bg-accent/12 text-accent",
  delivered: "bg-primary text-primary-ink",
  cancelled: "bg-ink/10 text-ink-soft line-through",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${BADGE[status]}`}>{ORDER_STATUS_LABEL[status]}</span>;
}

/** Frise de suivi : En attente → Confirmée → En préparation → Expédiée → Livrée (ou Annulée). */
export function StatusTimeline({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-surface-2 px-5 py-4 text-sm">
        <X size={18} className="text-accent" /> Cette commande a été annulée.
      </p>
    );
  }
  const current = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Suivi de la commande">
      {STEPS.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="flex flex-col items-center text-center" aria-current={i === current ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : done ? "bg-primary" : "bg-line"}`} />
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-primary text-primary-ink" : "bg-surface-2 text-ink-soft ring-1 ring-line"}`}>
                {done ? <Check size={15} /> : i + 1}
              </span>
              <span className={`h-0.5 flex-1 ${i === STEPS.length - 1 ? "opacity-0" : i < current ? "bg-primary" : "bg-line"}`} />
            </div>
            <span className={`mt-2 text-[0.7rem] leading-tight sm:text-xs ${i === current ? "font-semibold text-ink" : "text-ink-soft"}`}>{ORDER_STATUS_LABEL[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}
