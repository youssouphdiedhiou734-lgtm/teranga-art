import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { CartToast } from "@/components/cart/cart-toast";
import { PromoCountdown, SiteExtensions } from "@/components/extensions/site-extensions";
import { getActiveExtensions, getCategoryTree, getFooterPages, getSettings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";

export default async function ShopLayout({ children }: LayoutProps<"/">) {
  const [settings, tree, pages, extensions, current] = await Promise.all([
    getSettings(),
    getCategoryTree(),
    getFooterPages(),
    getActiveExtensions(),
    getCurrentUser(),
  ]);
  const role = current?.profile?.role;
  const promoEnd = new Date();
  promoEnd.setDate(promoEnd.getDate() + ((7 - promoEnd.getDay()) % 7 || 7));
  promoEnd.setHours(23, 59, 59, 0);

  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2">
        Aller au contenu
      </a>
      {extensions.has("promo-countdown") && <PromoCountdown endsAt={promoEnd.toISOString()} />}
      {settings.announcement.enabled && <AnnouncementBar text={settings.announcement.text} />}
      <Header
        categories={tree.map((c) => ({ id: c.id, name: c.name, slug: c.slug, children: c.children }))}
        account={current ? { name: current.profile?.full_name ?? null, isStaff: role === "admin" || role === "editor" } : null}
      />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer categories={tree} pages={pages} contact={settings.contact} newsletter={extensions.has("newsletter")} />
      <CartToast />
      <SiteExtensions active={[...extensions]} whatsapp={settings.contact.whatsapp} />
    </>
  );
}
