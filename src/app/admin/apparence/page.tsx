import { Check } from "lucide-react";
import { AdminHeader } from "@/components/admin/ui";
import { ActionButton } from "@/components/admin/form-controls";
import { setTheme } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { THEMES } from "@/lib/themes";

export const metadata = { title: "Apparence" };

/** CR4-I2 : changer le thème du site (appliqué immédiatement à toutes les pages). */
export default async function AppearancePage() {
  await requireRole(["admin"]);
  const { theme } = await getSettings();
  return (
    <>
      <AdminHeader title="Apparence" description="Choisissez le thème du site. Le changement s'applique immédiatement à toutes les pages de la boutique." />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {THEMES.map((t) => {
          const active = theme.active === t.id;
          return (
            <article key={t.id} data-theme={t.id} className={`overflow-hidden rounded-2xl ring-1 ${active ? "ring-2 ring-accent" : "ring-line"}`}>
              {/* Aperçu rendu avec les vraies variables du thème */}
              <div className="bg-bg p-5 text-ink">
                <div className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-xs ring-1 ring-line">
                  <span className="font-display text-base font-semibold tracking-widest text-brand">TERANGA <span className="text-accent">ART</span></span>
                  <span className="text-ink-soft">Boutique · Contact</span>
                </div>
                <div className="mt-4 rounded-lg bg-primary p-4 text-primary-ink">
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] opacity-80">Aperçu</p>
                  <p className="font-display mt-1 text-xl">L&apos;artisanat africain</p>
                  <span className="mt-3 inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-ink">Découvrir</span>
                </div>
                <div className="mt-4 flex gap-1.5">
                  {t.swatch.map((c) => <span key={c} className="h-6 w-6 rounded-full ring-1 ring-black/10" style={{ background: c }} />)}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-line bg-surface p-5 text-ink" data-theme="foret">
                <div>
                  <h2 className="font-display text-xl">{t.name}</h2>
                  <p className="text-sm text-ink-soft">{t.description}</p>
                </div>
                {active ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-ink"><Check size={14} /> Actif</span>
                ) : (
                  <form action={setTheme} className="shrink-0">
                    <input type="hidden" name="theme" value={t.id} />
                    <ActionButton className="btn btn-accent !px-4 !py-2 text-xs">Activer</ActionButton>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
