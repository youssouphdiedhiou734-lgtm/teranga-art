"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Smartphone } from "lucide-react";
import { simulatePayment } from "@/app/actions/shop";
import { formatPrice } from "@/lib/format";

/** Écran de paiement mobile simulé (Wave / Orange Money) — aucun débit réel. */
export function PaymentSimulator({ orderId, method, total, failed }: { orderId: string; method: "wave" | "orange_money"; total: number; failed: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [choice, setChoice] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const label = method === "wave" ? "Wave" : "Orange Money";

  function pay(success: boolean) {
    setChoice(success);
    setError(null);
    startTransition(async () => {
      const res = await simulatePayment(orderId, success);
      if (!res.ok) setError(res.message ?? "Erreur");
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="paiement" className="rounded-3xl border-2 border-dashed border-gold/60 bg-surface p-6 sm:p-8">
      <p className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold">
        Simulation — aucun débit réel
      </p>
      <h2 id="paiement" className="font-display mt-4 flex items-center gap-3 text-2xl">
        <Smartphone className="text-accent" /> Paiement {label}
      </h2>
      <p className="mt-2 text-ink-soft">
        Montant à régler : <strong className="text-ink">{formatPrice(total)}</strong>. Dans un vrai déploiement, vous valideriez ici sur votre téléphone.
      </p>
      {failed && <p role="alert" className="mt-4 rounded-xl bg-accent/10 px-4 py-3 text-sm ring-1 ring-accent/40">Le paiement précédent a échoué (simulation). Vous pouvez réessayer.</p>}
      {error && <p role="alert" className="mt-4 text-sm text-accent">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => pay(true)} disabled={pending} className="btn btn-primary">
          {pending && choice === true && <Loader2 size={16} className="animate-spin" />} Simuler un paiement réussi
        </button>
        <button type="button" onClick={() => pay(false)} disabled={pending} className="btn btn-outline">
          {pending && choice === false && <Loader2 size={16} className="animate-spin" />} Simuler un échec
        </button>
      </div>
    </section>
  );
}
