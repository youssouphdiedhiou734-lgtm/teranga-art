import Image from "next/image";
import { imageUrl } from "@/lib/format";

const PHOTO = "https://images.unsplash.com/photo-1768902406144-a348c559c73c";

/** Mise en page des écrans d'authentification : photo éditoriale + carte de formulaire. */
export function AuthShell({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-24 pt-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8 lg:pt-14">
      <div className="relative hidden min-h-[560px] overflow-hidden rounded-3xl lg:block">
        <Image src={imageUrl(PHOTO, 1200)} alt="Mains d'artisan tressant un panier" fill sizes="45vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#173f32]/85 via-[#173f32]/20 to-transparent" />
        <p className="font-display absolute bottom-10 left-10 right-10 text-3xl leading-snug text-[#f7f3ea]">
          « Chaque pièce porte la trace de son artisan. »
        </p>
      </div>
      <div className="mx-auto w-full max-w-md self-center">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display mt-2 text-[clamp(2.2rem,4.5vw,3.2rem)] leading-tight">{title}</h1>
        {intro && <div className="mt-3 text-ink-soft">{intro}</div>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
