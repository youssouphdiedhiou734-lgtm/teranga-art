"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, FolderTree, LayoutDashboard, LogOut, Menu, Package, Palette, Puzzle, Settings, ShoppingCart, Store, Users, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { signOut } from "@/app/actions/auth";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, admin: false },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart, admin: true },
  { href: "/admin/produits", label: "Produits", icon: Package, admin: false },
  { href: "/admin/categories", label: "Catégories", icon: FolderTree, admin: false },
  { href: "/admin/pages", label: "Pages", icon: FileText, admin: false },
  { href: "/admin/utilisateurs", label: "Utilisateurs", icon: Users, admin: true },
  { href: "/admin/apparence", label: "Apparence", icon: Palette, admin: true },
  { href: "/admin/extensions", label: "Extensions", icon: Puzzle, admin: true },
  { href: "/admin/reglages", label: "Réglages", icon: Settings, admin: true },
];

export function AdminNav({ isAdmin, name, roleLabel }: { isAdmin: boolean; name: string; roleLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- ferme le menu mobile à chaque navigation
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <nav aria-label="Administration" className="flex flex-1 flex-col gap-1">
      {ITEMS.filter((i) => isAdmin || !i.admin).map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              active ? "bg-[#f7f3ea] font-semibold text-[#173f32]" : "text-[#f7f3ea]/80 hover:bg-white/10 hover:text-[#f7f3ea]"
            }`}
          >
            <i.icon size={18} /> {i.label}
          </Link>
        );
      })}
      <div className="mt-auto border-t border-white/15 pt-4">
        <p className="px-3 text-sm font-semibold text-[#f7f3ea]">{name}</p>
        <p className="px-3 text-xs uppercase tracking-widest text-[#d9c5a2]">{roleLabel}</p>
        <Link href="/" className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#f7f3ea]/80 hover:bg-white/10">
          <Store size={18} /> Voir la boutique
        </Link>
        <form action={signOut}>
          <button type="submit" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#f7f3ea]/80 hover:bg-white/10 hover:text-[#f7f3ea]">
            <LogOut size={18} /> Se déconnecter
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-[#173f32] px-5 py-3 lg:hidden">
        <span className="whitespace-nowrap [&_.text-accent]:!text-[#d9c5a2]"><Logo light /></span>
        <button type="button" onClick={() => setOpen(true)} aria-label="Ouvrir le menu d'administration" aria-expanded={open} className="grid h-10 w-10 place-items-center rounded-full text-[#f7f3ea] hover:bg-white/10">
          <Menu size={22} />
        </button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside
        className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-8 overflow-y-auto bg-[#173f32] p-5 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0`}
      >
        <div className="flex items-center justify-between">
          <span className="whitespace-nowrap [&_.text-accent]:!text-[#d9c5a2]"><Logo light /></span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le menu" className="grid h-9 w-9 place-items-center rounded-full text-[#f7f3ea] hover:bg-white/10 lg:hidden">
            <X size={20} />
          </button>
        </div>
        {nav}
      </aside>
    </>
  );
}
