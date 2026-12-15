import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AdminHeader({ title, description, back, actions }: { title: string; description?: string; back?: { href: string; label: string }; actions?: React.ReactNode }) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-accent">
          <ArrowLeft size={14} /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(2rem,3.5vw,2.8rem)] leading-tight">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-ink-soft">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6 ${className}`}>
      {title && <h2 className="font-display mb-4 text-xl">{title}</h2>}
      {children}
    </section>
  );
}

export function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "error" }) {
  return (
    <p role="status" className={`mb-6 rounded-xl px-4 py-3 text-sm ring-1 ${tone === "ok" ? "bg-primary/10 ring-primary/30" : "bg-accent/10 ring-accent/40"}`}>
      {children}
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-surface-2 px-6 py-10 text-center text-ink-soft">{children}</p>;
}

/** Tableau responsive : défilement horizontal sur mobile. */
export function Table({ head, children }: { head: React.ReactNode[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-surface ring-1 ring-line">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-soft">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "off" }) {
  const cls = { neutral: "bg-surface-2 text-ink", ok: "bg-primary/12 text-primary", warn: "bg-gold/20 text-ink", off: "bg-ink/10 text-ink-soft" }[tone];
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}
