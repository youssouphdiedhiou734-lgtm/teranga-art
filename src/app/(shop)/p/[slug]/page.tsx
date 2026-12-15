import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Breadcrumbs } from "@/components/catalog/breadcrumbs";
import { RichText } from "@/components/content/rich-text";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { Page } from "@/lib/types";

const getPage = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase.from("pages").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  return data as Page | null;
});

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const page = await getPage((await params).slug);
  return page ? { title: page.title, description: page.excerpt ?? undefined } : { title: "Page introuvable" };
}

/** Pages de contenu créées depuis l'administration (CMS, CR4-I3). */
export default async function ContentPage({ params }: PageProps<"/p/[slug]">) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-10 lg:pt-14">
      <Breadcrumbs items={[{ label: "Accueil", href: "/" }, { label: page.title }]} />
      <header className="mt-8 border-b border-line pb-8">
        <h1 className="font-display text-[clamp(2.4rem,5vw,3.8rem)] leading-tight">{page.title}</h1>
        {page.excerpt && <p className="mt-4 text-lg text-ink-soft">{page.excerpt}</p>}
        <p className="mt-4 text-xs uppercase tracking-widest text-ink-soft">Mise à jour le {formatDate(page.updated_at)}</p>
      </header>
      <div className="mt-8 text-[1.05rem]">
        <RichText content={page.content} />
      </div>
    </article>
  );
}
