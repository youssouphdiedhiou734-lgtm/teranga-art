"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { useCart } from "@/components/cart/cart-context";

type NavCategory = { id: string; name: string; slug: string; children: { id: string; name: string; slug: string }[] };

export function Header({
  categories,
  account,
}: {
  categories: NavCategory[];
  account: { name: string | null; isStaff: boolean } | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { count, ready, lastAdded } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fermer les menus à chaque navigation
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
    setShopOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const links = [
    { href: "/boutique?tri=recent", label: "Nouveautés" },
    { href: "/boutique?promo=1", label: "Promotions" },
    { href: "/a-propos", label: "Notre histoire" },
    { href: "/contact", label: "Contact" },
  ];

  function submitSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    router.push(q ? `/boutique?q=${encodeURIComponent(q)}` : "/boutique");
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        scrolled ? "bg-bg/90 shadow-[0_1px_0_var(--line)] backdrop-blur-md" : "bg-bg"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-6 px-5 lg:px-8">
        <button
          className="-ml-2 p-2 lg:hidden"
          aria-label="Ouvrir le menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={22} strokeWidth={1.6} />
        </button>

        <Logo className="mr-auto lg:mr-6" />

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 text-[0.9rem] lg:flex">
          <div className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
            <Link
              href="/boutique"
              className="flex items-center gap-1 py-6 font-medium hover:text-accent"
              aria-haspopup="true"
              aria-expanded={shopOpen}
              onFocus={() => setShopOpen(true)}
            >
              Boutique <ChevronDown size={14} className={`transition-transform ${shopOpen ? "rotate-180" : ""}`} />
            </Link>
            <AnimatePresence>
              {shopOpen && categories.length > 0 && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.22 }}
                  className="absolute left-[-1.5rem] top-full w-[min(860px,80vw)] rounded-2xl border border-line bg-surface p-8 shadow-[0_24px_60px_-30px_rgba(56,43,35,0.45)]"
                >
                  <div className="grid grid-cols-4 gap-x-8 gap-y-6">
                    {categories.map((c) => (
                      <div key={c.id}>
                        <Link href={`/categorie/${c.slug}`} className="font-display text-lg font-semibold hover:text-accent">
                          {c.name}
                        </Link>
                        <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
                          {c.children.map((s) => (
                            <li key={s.id}>
                              <Link href={`/categorie/${s.slug}`} className="hover:text-accent">
                                {s.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 border-t border-line pt-4 text-sm">
                    <Link href="/boutique" className="font-semibold text-accent hover:underline">
                      Voir toute la collection →
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="font-medium hover:text-accent">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 lg:ml-auto">
          <button className="p-2.5 hover:text-accent" aria-label="Rechercher" onClick={() => setSearchOpen((v) => !v)}>
            <Search size={20} strokeWidth={1.6} />
          </button>
          <Link
            href={account ? (account.isStaff ? "/admin" : "/compte") : "/connexion"}
            className="hidden p-2.5 hover:text-accent sm:block"
            aria-label={account ? "Mon compte" : "Se connecter"}
            title={account ? (account.isStaff ? "Administration" : "Mon compte") : "Se connecter"}
          >
            <User size={20} strokeWidth={1.6} />
          </Link>
          <Link href="/panier" className="relative p-2.5 hover:text-accent" aria-label={`Panier, ${count} article(s)`}>
            <motion.span
              key={lastAdded?.at ?? 0}
              initial={lastAdded && !reduce ? { scale: 1.35, rotate: -8 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 14 }}
              className="block"
            >
              <ShoppingBag size={20} strokeWidth={1.6} />
            </motion.span>
            {ready && count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-ink">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-line bg-bg"
          >
            <form onSubmit={submitSearch} className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-5" role="search">
              <Search size={20} className="text-ink-soft" />
              <input
                ref={searchRef}
                name="q"
                type="search"
                placeholder="Rechercher un produit, une matière, une référence…"
                aria-label="Rechercher un produit"
                className="font-display w-full bg-transparent text-xl outline-none placeholder:text-ink-soft/60"
              />
              <button type="submit" className="btn btn-accent !py-2.5">
                Rechercher
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-[#382b23]/40 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-[86vw] max-w-sm flex-col overflow-y-auto bg-bg lg:hidden"
              initial={reduce ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Menu mobile"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-line px-5">
                <Logo />
                <button className="p-2" aria-label="Fermer le menu" onClick={() => setMobileOpen(false)}>
                  <X size={22} />
                </button>
              </div>
              <nav className="flex-1 px-5 py-6">
                <Link href="/boutique" className="font-display block py-2 text-2xl">
                  Toute la boutique
                </Link>
                <ul className="mt-2 space-y-1 border-l border-line pl-4">
                  {categories.map((c) => (
                    <li key={c.id}>
                      <Link href={`/categorie/${c.slug}`} className="block py-1.5 text-ink-soft hover:text-accent">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 space-y-1">
                  {links.map((l) => (
                    <Link key={l.href} href={l.href} className="font-display block py-2 text-xl">
                      {l.label}
                    </Link>
                  ))}
                </div>
              </nav>
              <div className="border-t border-line p-5">
                <Link href={account ? (account.isStaff ? "/admin" : "/compte") : "/connexion"} className="btn btn-primary w-full">
                  <User size={16} /> {account ? (account.isStaff ? "Administration" : "Mon compte") : "Se connecter"}
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
