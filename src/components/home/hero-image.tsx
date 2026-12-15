"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/** Photographie immersive du hero, avec léger effet de zoom et de parallaxe. */
export function HeroImage({ src }: { src: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 120]);
  return (
    <motion.div
      className="absolute inset-0"
      style={reduce ? undefined : { y }}
      initial={reduce ? false : { scale: 1.08 }}
      animate={{ scale: 1 }}
      transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <Image src={src} alt="Tissus wax colorés exposés dans un marché" fill priority sizes="100vw" className="object-cover" />
    </motion.div>
  );
}
