"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Sélecteur de tri : navigue immédiatement vers l'URL correspondante. */
export function SortSelect({ value, options }: { value: string; options: { value: string; label: string; href: string }[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-ink-soft">Trier par</span>
      <select
        value={value}
        disabled={pending}
        onChange={(e) => {
          const href = options.find((o) => o.value === e.target.value)?.href;
          if (href) startTransition(() => router.push(href, { scroll: false }));
        }}
        className="field !w-auto !py-2 !pr-8 text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
