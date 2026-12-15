import { Puzzle } from "lucide-react";
import { AdminHeader, Pill } from "@/components/admin/ui";
import { ActionButton, ConfirmButton } from "@/components/admin/form-controls";
import { setExtension } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Extension } from "@/lib/types";

export const metadata = { title: "Extensions" };

/** CR4-I4 : ajouter (installer), activer, désactiver ou retirer une extension. */
export default async function ExtensionsPage() {
  await requireRole(["admin"]);
  const supabase = await createClient();
  const { data } = await supabase.from("extensions").select("slug,name,description,version,is_installed,is_active").order("name");
  const exts = (data ?? []) as Extension[];

  return (
    <>
      <AdminHeader title="Extensions" description="Modules optionnels du site. Une extension installée et active apparaît immédiatement dans la boutique." />
      <ul className="grid gap-4 md:grid-cols-2">
        {exts.map((x) => (
          <li key={x.slug} className="flex flex-col rounded-2xl bg-surface p-5 ring-1 ring-line">
            <div className="flex items-start gap-4">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${x.is_active ? "bg-primary text-primary-ink" : "bg-surface-2 text-ink-soft"}`}><Puzzle size={20} /></span>
              <div className="flex-1">
                <h2 className="font-display text-xl">{x.name} <span className="font-sans text-xs text-ink-soft">v{x.version}</span></h2>
                <p className="mt-1 text-sm text-ink-soft">{x.description}</p>
              </div>
              {x.is_active ? <Pill tone="ok">Active</Pill> : x.is_installed ? <Pill tone="warn">Désactivée</Pill> : <Pill tone="off">Non installée</Pill>}
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              {!x.is_installed ? (
                <Op slug={x.slug} op="install" label="Installer" primary />
              ) : (
                <>
                  {x.is_active ? <Op slug={x.slug} op="deactivate" label="Désactiver" /> : <Op slug={x.slug} op="activate" label="Activer" primary />}
                  <form action={setExtension}>
                    <input type="hidden" name="slug" value={x.slug} />
                    <input type="hidden" name="op" value="uninstall" />
                    <ConfirmButton message={`Désinstaller « ${x.name} » ?`} className="btn btn-outline !px-4 !py-2 text-xs !text-accent">Désinstaller</ConfirmButton>
                  </form>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Op({ slug, op, label, primary }: { slug: string; op: string; label: string; primary?: boolean }) {
  return (
    <form action={setExtension}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="op" value={op} />
      <ActionButton className={`btn ${primary ? "btn-primary" : "btn-outline"} !px-4 !py-2 text-xs`}>{label}</ActionButton>
    </form>
  );
}
