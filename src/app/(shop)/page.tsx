import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gem, HandHeart, Leaf, Truck } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ProductCard } from "@/components/product/product-card";
import { HeroImage } from "@/components/home/hero-image";
import { getCategoryTree, getProducts } from "@/lib/data";
import { imageUrl } from "@/lib/format";
import type { Product } from "@/lib/types";

const HERO = "https://images.unsplash.com/photo-1768212565426-58b089b6386d";
const ARTISAN = "https://images.unsplash.com/photo-1768902406144-a348c559c73c";
const LOOM = "https://images.unsplash.com/photo-1640292343595-889db1c8262e";
const POTTERY = "https://images.unsplash.com/photo-1595351298020-038700609878";

export default async function HomePage() {
  const [tree, featured, recent, promos] = await Promise.all([
    getCategoryTree(),
    getProducts({ featured: true, perPage: 8 }),
    getProducts({ sort: "recent", perPage: 8 }),
    getProducts({ promo: true, perPage: 4 }),
  ]);

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <HeroImage src={imageUrl(HERO, 2000)} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(100deg, var(--hero-overlay) 0%, var(--hero-overlay) 38%, rgba(23,63,50,0.35) 72%, rgba(23,63,50,0.15) 100%)" }} />
        </div>
        <div className="mx-auto grid min-h-[calc(100svh-108px)] max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-[1.25fr_0.75fr] lg:px-8">
          <div className="max-w-2xl text-[#f7f3ea]">
            <Reveal>
              <p className="eyebrow !text-[#d9c5a2]">Maison d&apos;artisanat · Ziguinchor, Sénégal</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h1 className="font-display mt-5 text-[clamp(2.8rem,7vw,5.6rem)] font-medium leading-[0.98]">
                L&apos;artisanat africain <em className="font-normal text-[#d9c5a2]">à portée de main.</em>
              </h1>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed text-[#f7f3ea]/90">
                Wax, cuir, perles, terre et bois : des pièces façonnées à la main par des artisans d&apos;Afrique de l&apos;Ouest,
                sélectionnées pour leur caractère et leur savoir-faire.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/boutique" className="btn btn-accent">
                  Découvrir la collection <ArrowRight size={16} />
                </Link>
                <Link href="/a-propos" className="btn btn-ghost-light">
                  Notre histoire
                </Link>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.45} y={40} className="hidden justify-self-end lg:block">
            <figure className="relative w-72 rotate-[2deg] overflow-hidden rounded-[1.75rem] border border-white/20 bg-[#f7f3ea] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem]">
                <Image src={imageUrl(ARTISAN, 700)} alt="Mains d'artisan tressant un panier" fill sizes="288px" className="object-cover" />
              </div>
              <figcaption className="px-2 pb-1 pt-3 text-[#382b23]">
                <span className="eyebrow">Fait main</span>
                <p className="font-display text-lg leading-tight">Chaque pièce porte la trace de son artisan.</p>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* ───────── CATÉGORIES ───────── */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <SectionHeading eyebrow="Explorer" title="Les univers de la maison" href="/boutique" cta="Toute la boutique" />
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2 lg:gap-5">
          {tree.slice(0, 8).map((c, i) => (
            <Reveal key={c.id} delay={(i % 4) * 0.07} className={i === 0 ? "col-span-2 row-span-2" : i === 3 ? "md:col-span-2" : ""}>
              <Link
                href={`/categorie/${c.slug}`}
                className={`group relative block h-full overflow-hidden rounded-2xl bg-surface-2 ${i === 0 ? "aspect-square md:aspect-auto md:min-h-[520px]" : i === 3 ? "aspect-square md:aspect-[2/1]" : "aspect-square"}`}
              >
                {c.image_url && (
                  <Image
                    src={imageUrl(c.image_url, i === 0 ? 1100 : 600)}
                    alt=""
                    fill
                    sizes={i === 0 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                    className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#173f32]/80 via-[#173f32]/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-[#f7f3ea] lg:p-6">
                  <h3 className={`font-display leading-tight ${i === 0 ? "text-3xl lg:text-4xl" : "text-xl"}`}>{c.name}</h3>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs tracking-wide text-[#d9c5a2] opacity-90 transition-transform group-hover:translate-x-1">
                    Découvrir <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── POPULAIRES ───────── */}
      <ProductRail
        eyebrow="Sélection de la maison"
        title="Les incontournables"
        products={featured.products}
        href="/boutique"
        tone="surface"
      />

      {/* ───────── ARTISANAT ───────── */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image src={imageUrl(LOOM, 1100)} alt="Artisan travaillant sur un métier à tisser" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-8 -right-4 hidden w-48 overflow-hidden rounded-2xl border-[6px] border-bg sm:block lg:-right-10">
            <div className="relative aspect-square">
              <Image src={imageUrl(POTTERY, 400)} alt="Mains façonnant l'argile sur un tour de potier" fill sizes="192px" className="object-cover" />
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">Savoir-faire</p>
          <h2 className="font-display mt-3 text-[clamp(2.2rem,4.5vw,3.4rem)] leading-[1.05]">
            Des gestes transmis de génération en génération.
          </h2>
          <p className="mt-6 leading-relaxed text-ink-soft">
            Tisserands, maroquiniers, potiers, sculpteurs, perliers : derrière chaque objet se trouve un atelier et une technique
            apprise auprès des anciens. TERANGA ART met ces savoir-faire en lumière et les rend accessibles, au Sénégal comme à
            l&apos;international.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6">
            {[
              ["Tissage", "Pagnes et fibres végétales tressées à la main."],
              ["Maroquinerie", "Cuir tanné, découpé et cousu à la main."],
              ["Terre & céramique", "Pièces tournées et cuites une à une."],
              ["Sculpture", "Masques et statuettes taillés dans le bois."],
            ].map(([t, d]) => (
              <div key={t} className="border-t border-line pt-4">
                <dt className="font-display text-xl">{t}</dt>
                <dd className="mt-1 text-sm text-ink-soft">{d}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* ───────── NOUVEAUTÉS ───────── */}
      <ProductRail eyebrow="Fraîchement arrivées" title="Nouveautés" products={recent.products} href="/boutique?tri=recent" />

      {/* ───────── PROMOTIONS ───────── */}
      {promos.products.length > 0 && (
        <section className="bg-primary text-primary-ink">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow !text-[#d9c5a2]">Offres du moment</p>
                <h2 className="font-display mt-2 text-[clamp(2rem,4vw,3rem)]">Promotions</h2>
              </div>
              <Link href="/boutique?promo=1" className="inline-flex items-center gap-2 text-sm font-semibold text-[#d9c5a2] hover:underline">
                Toutes les promotions <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6 [&_h3]:text-primary-ink [&_p]:text-primary-ink/85">
              {promos.products.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ───────── QUALITÉ & AUTHENTICITÉ ───────── */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <p className="eyebrow">Notre engagement</p>
            <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3rem)] leading-tight">Qualité et authenticité, sans compromis.</h2>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: HandHeart, t: "Fait main", d: "Chaque article est réalisé à la main, en petites séries. De légères variations font partie de son charme." },
            { icon: Leaf, t: "Matières naturelles", d: "Cuir, coton, fibres végétales, terre, bois et beurres végétaux." },
            { icon: Gem, t: "Sélection exigeante", d: "Finitions, solidité et confort sont vérifiés avant la mise en ligne." },
            { icon: Truck, t: "Livraison ou retrait", d: "Livraison à domicile ou retrait sur place à Ziguinchor, au choix lors de la commande." },
          ].map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 0.07} className="bg-surface p-8">
              <Icon size={26} strokeWidth={1.4} className="text-gold" />
              <h3 className="font-display mt-5 text-xl">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── PRÉSENTATION ───────── */}
      <section className="bg-surface-2">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-24 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <Reveal>
            <p className="eyebrow">La maison</p>
            <h2 className="font-display mt-3 text-[clamp(2.4rem,5vw,4rem)] leading-[1]">
              <span className="text-accent">Teranga</span>, l&apos;hospitalité en héritage.
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="space-y-5 text-[1.05rem] leading-relaxed text-ink-soft lg:pt-10">
            <p>
              En wolof, <em>teranga</em> désigne l&apos;hospitalité, cette manière sénégalaise d&apos;accueillir l&apos;autre avec générosité.
              TERANGA ART est née de cette idée : ouvrir la porte des ateliers d&apos;Afrique de l&apos;Ouest au plus grand nombre.
            </p>
            <p>
              Notre boutique rassemble des créations de mode, de maroquinerie, de bijouterie, de décoration et de bien-être, présentées
              avec soin et livrées partout au Sénégal.
            </p>
            <Link href="/a-propos" className="inline-flex items-center gap-2 pt-2 font-semibold text-accent hover:underline">
              Découvrir notre histoire <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ───────── APPEL À L'ACTION ───────── */}
      <section className="mx-auto max-w-7xl px-5 pt-24 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-accent px-8 py-16 text-accent-ink sm:px-14 lg:py-20">
            <svg aria-hidden className="absolute -right-16 -top-16 h-80 w-80 opacity-15" viewBox="0 0 100 100">
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={15 + i * 8} y={15 + i * 8} width={70 - i * 16} height={70 - i * 16} transform="rotate(45 50 50)" fill="none" stroke="currentColor" strokeWidth="1.2" />
              ))}
            </svg>
            <div className="relative max-w-2xl">
              <h2 className="font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.05]">Offrez une pièce qui raconte une histoire.</h2>
              <p className="mt-4 max-w-lg opacity-90">
                Paiement Wave, Orange Money (simulation) ou à la livraison. Livraison offerte à Ziguinchor dès 75 000 FCFA.
              </p>
              <Link href="/boutique" className="btn mt-8 bg-[#f7f3ea] text-[#173f32] hover:bg-white">
                Découvrir la collection <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function SectionHeading({ eyebrow, title, href, cta }: { eyebrow: string; title: string; href?: string; cta?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="font-display mt-2 text-[clamp(2rem,4vw,3rem)] leading-tight">{title}</h2>
      </Reveal>
      {href && (
        <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline">
          {cta ?? "Voir tout"} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

function ProductRail({
  eyebrow,
  title,
  products,
  href,
  tone,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  href: string;
  tone?: "surface";
}) {
  if (products.length === 0) return null;
  return (
    <section className={tone === "surface" ? "bg-surface" : ""}>
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} href={href} />
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {products.slice(0, 8).map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 0.06}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
