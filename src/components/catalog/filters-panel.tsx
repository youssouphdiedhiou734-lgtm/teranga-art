"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

/**
 * Panneau de filtres : colonne latérale sur grand écran,
 * tiroir plein écran sur mobile (un seul exemplaire du formulaire dans le DOM).
 */
export function FiltersPanel({ activeCount, children }: { activeCount: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Ferme le tiroir après application des filtres (changement d'URL).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronisation avec la navigation
    setOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-outline w-full !justify-center lg:hidden"
        aria-expanded={open}
        aria-controls="filtres"
      >
        <SlidersHorizontal size={16} /> Filtres{activeCount > 0 ? ` (${activeCount})` : ""}
      </button>

      {open && <div className="fixed inset-0 z-40 bg-[#382b23]/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <aside
        id="filtres"
        aria-label="Filtres du catalogue"
        className={`${
          open ? "fixed inset-y-0 left-0 z-50 flex w-[min(88vw,360px)] flex-col overflow-y-auto bg-bg p-6 shadow-2xl" : "hidden"
        } lg:static lg:z-auto lg:block lg:w-auto lg:overflow-visible lg:bg-transparent lg:p-0 lg:shadow-none`}
      >
        <div className="mb-6 flex items-center justify-between lg:hidden">
          <p className="font-display text-2xl">Filtres</p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer les filtres" className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2">
            <X size={20} />
          </button>
        </div>
        {children}
      </aside>
    </>
  );
}
