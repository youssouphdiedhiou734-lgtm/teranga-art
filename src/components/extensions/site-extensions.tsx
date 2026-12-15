"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle } from "lucide-react";

/** Rendu des extensions activées depuis l'administration (CR4-I4). */
export function SiteExtensions({ active, whatsapp }: { active: string[]; whatsapp: string }) {
  return (
    <>
      {active.includes("whatsapp-button") && whatsapp && <WhatsAppButton phone={whatsapp} />}
      {active.includes("cookie-consent") && <CookieConsent />}
    </>
  );
}

function WhatsAppButton({ phone }: { phone: string }) {
  return (
    <a
      href={`https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent("Bonjour TERANGA ART, j'ai une question.")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Nous contacter sur WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#173f32] text-[#f7f3ea] shadow-[0_12px_30px_-10px_rgba(23,63,50,0.7)] transition-transform hover:scale-105"
    >
      <MessageCircle size={24} />
    </a>
  );
}

function CookieConsent() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du consentement stocké
    setShow(!localStorage.getItem("ta-cookie-consent"));
  }, []);
  function decide(value: "accept" | "refuse") {
    localStorage.setItem("ta-cookie-consent", value);
    setShow(false);
  }
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          role="dialog"
          aria-label="Information sur les cookies"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-2xl border border-line bg-surface p-5 shadow-xl sm:left-6 sm:right-auto"
        >
          <p className="text-sm leading-relaxed">
            Ce site utilise uniquement des cookies nécessaires à son fonctionnement (session, panier). Aucun cookie publicitaire.
          </p>
          <div className="mt-4 flex gap-2">
            <button className="btn btn-accent !py-2" onClick={() => decide("accept")}>
              J&apos;ai compris
            </button>
            <button className="btn btn-outline !py-2" onClick={() => decide("refuse")}>
              Refuser l&apos;optionnel
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Bandeau compte à rebours (extension promo-countdown). */
export function PromoCountdown({ endsAt }: { endsAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- horloge côté client uniquement
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const diff = Math.max(0, new Date(endsAt).getTime() - now);
  if (diff === 0) return null;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return (
    <div className="bg-accent px-4 py-2 text-center text-[0.8rem] font-medium text-accent-ink">
      Opération Teranga : jusqu&apos;à -20 % sur une sélection —{" "}
      <span className="tabular-nums">
        {d} j {String(h).padStart(2, "0")} h {String(m).padStart(2, "0")} min {String(s).padStart(2, "0")} s
      </span>
    </div>
  );
}
