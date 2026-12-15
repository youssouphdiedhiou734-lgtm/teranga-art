import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { AdminHeader, Empty, Notice, Pill, Table } from "@/components/admin/ui";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Pages" };

export default async function AdminPagesPage({ searchParams }: PageProps<"/admin/pages">) {
  await requireRole(["admin", "editor"]);
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: pages } = await supabase.from("pages").select("id,title,slug,is_published,show_in_footer,updated_at").order("updated_at", { ascending: false });
  return (
    <>
      <AdminHeader
        title="Pages"
        description="Pages de contenu du site (CMS), publiées à l'adresse /p/…"
        actions={<Link href="/admin/pages/nouvelle" className="btn btn-accent"><Plus size={16} /> Nouvelle page</Link>}
      />
      {sp.supprime && <Notice>Page supprimée.</Notice>}
      {pages?.length ? (
        <Table head={["Titre", "Adresse", "État", "Modifiée", ""]}>
          {pages.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3"><Link href={`/admin/pages/${p.id}`} className="font-semibold hover:text-accent">{p.title}</Link></td>
              <td className="px-4 py-3 font-mono text-xs text-ink-soft">/p/{p.slug}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-1">
                  {p.is_published ? <Pill tone="ok">Publiée</Pill> : <Pill tone="off">Brouillon</Pill>}
                  {p.show_in_footer && <Pill>Pied de page</Pill>}
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{formatDate(p.updated_at)}</td>
              <td className="px-4 py-3 text-right">
                {p.is_published && <Link href={`/p/${p.slug}`} target="_blank" aria-label={`Voir ${p.title}`} className="inline-grid h-8 w-8 place-items-center rounded-full hover:bg-surface-2"><ExternalLink size={14} /></Link>}
              </td>
            </tr>
          ))}
        </Table>
      ) : (
        <Empty>Aucune page.</Empty>
      )}
    </>
  );
}
