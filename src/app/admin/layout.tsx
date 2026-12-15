import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireRole } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Administration TERANGA ART" },
  robots: { index: false, follow: false },
};

/** Espace réservé : admin et éditeur. Chaque page et action revérifie le rôle. */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { profile } = await requireRole(["admin", "editor"]);
  return (
    <div className="min-h-screen bg-bg lg:flex">
      <AdminNav
        isAdmin={profile.role === "admin"}
        name={profile.full_name || profile.email || "Compte"}
        roleLabel={profile.role === "admin" ? "Administrateur" : "Éditeur"}
      />
      <main id="contenu" className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        {children}
      </main>
    </div>
  );
}
