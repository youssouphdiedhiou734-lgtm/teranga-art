import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { AdminHeader, Card, Notice } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form-controls";
import { PageForm } from "@/components/admin/page-form";
import { deletePage } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Page } from "@/lib/types";

export const metadata = { title: "Modifier la page" };

export default async function EditPagePage({ params, searchParams }: PageProps<"/admin/pages/[id]">) {
  await requireRole(["admin", "editor"]);
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const page = data as Page;
  return (
    <>
      <AdminHeader
        title={page.title}
        back={{ href: "/admin/pages", label: "Pages" }}
        actions={page.is_published ? <Link href={`/p/${page.slug}`} target="_blank" className="btn btn-outline"><ExternalLink size={15} /> Voir la page</Link> : undefined}
      />
      {sp.cree && <Notice>Page créée.</Notice>}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card><PageForm page={page} /></Card>
        <Card title="Supprimer" className="h-fit">
          <form action={deletePage}>
            <input type="hidden" name="id" value={page.id} />
            <ConfirmButton message={`Supprimer définitivement la page « ${page.title} » ?`}><Trash2 size={15} /> Supprimer la page</ConfirmButton>
          </form>
        </Card>
      </div>
    </>
  );
}
