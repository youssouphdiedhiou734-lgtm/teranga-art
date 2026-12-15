import Link from "next/link";

/** Logo : motif losange inspiré des tissages, et logotype éditorial. */
export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" aria-label="TERANGA ART — accueil" className={`group inline-flex items-center gap-2.5 ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden className="shrink-0 transition-transform duration-500 group-hover:rotate-45">
        <rect x="6" y="6" width="20" height="20" transform="rotate(45 16 16)" fill="none" stroke="var(--gold)" strokeWidth="1.6" />
        <rect x="11" y="11" width="10" height="10" transform="rotate(45 16 16)" fill="var(--accent)" />
      </svg>
      <span className="leading-none">
        <span className={`font-display block text-[1.35rem] font-semibold tracking-[0.12em] ${light ? "text-[#f7f3ea]" : "text-brand"}`}>
          TERANGA <span className="text-accent">ART</span>
        </span>
      </span>
    </Link>
  );
}
