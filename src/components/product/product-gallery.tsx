"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { imageUrl } from "@/lib/format";
import type { ProductImage } from "@/lib/types";

export function ProductGallery({ images, name, badge }: { images: ProductImage[]; name: string; badge?: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const current = images[index];

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {images.length > 1 && (
        <ul className="flex gap-3 md:flex-col" aria-label="Photos du produit">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Afficher la photo ${i + 1} sur ${images.length}`}
                aria-current={i === index}
                className={`relative block h-20 w-16 overflow-hidden rounded-xl transition md:h-24 md:w-20 ${
                  i === index ? "ring-2 ring-accent ring-offset-2 ring-offset-bg" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={imageUrl(img.url, 200)} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-3xl bg-surface-2">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={current?.id ?? "placeholder"}
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={imageUrl(current?.url, 1200)}
              alt={current?.alt ?? name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        {badge && <div className="absolute left-4 top-4 z-10 flex flex-col gap-2">{badge}</div>}
      </div>
    </div>
  );
}
