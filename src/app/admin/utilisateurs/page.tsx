import { AdminHeader, Card, Table } from "@/components/admin/ui";
import { EditorForm, RoleForm } from "@/components/admin/admin-small-forms";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { Role } from "@/lib/types";

export const metadata = { title: "Utilisateurs" };

export default async function AdminUsersPage() {
  const { user } = await requireRole(["admin"]);
  const supabase = await createClient();
  const [{ data: users }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("id,email,full_name,phone,role,created_at").order("created_at", { ascending: false }),
    supabase.from("orders").select("user_id"),
  ]);
  const n = (id: string) => (orders ?? []).filter((o) => o.user_id === id).length;

  return (
    <>
      <AdminHeader title="Utilisateurs" description="Rôles : Administrateur (tout), Éditeur (catalogue et pages), Client (achats)." />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Table head={["Utilisateur", "Inscription", "Commandes", "Rôle"]}>
          {(users ?? []).map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3">
                <p className="font-semibold">{u.full_name || "—"}{u.id === user.id && <span className="ml-2 text-xs font-normal text-ink-soft">(vous)</span>}</p>
                <p className="text-xs text-ink-soft">{u.email}{u.phone ? ` · ${u.phone}` : ""}</p>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{formatDate(u.created_at)}</td>
              <td className="px-4 py-3">{n(u.id)}</td>
              <td className="px-4 py-3"><RoleForm id={u.id} role={u.role as Role} self={u.id === user.id} /></td>
            </tr>
          ))}
        </Table>
        <Card title="Créer un compte éditeur" className="h-fit">
          <p className="mb-4 text-sm text-ink-soft">L&apos;éditeur gère produits, catégories et pages, sans accès aux commandes, utilisateurs ni réglages.</p>
          <EditorForm />
        </Card>
      </div>
    </>
  );
}
