"use client";

import Image from "next/image";
import { motion } from "motion/react";

/**
 * Theme-aware pencil illustration for the hero's image half: three vignettes
 * (a writer at a desk, two people in conversation, a reader with a paper).
 * Both PNGs have transparent backgrounds, so they sit directly on the page
 * background; class-based dark mode picks the matching line color — dark
 * strokes in light theme, white strokes in dark theme.
 */
export function HeroIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
      className="absolute inset-0 p-6 sm:p-10 lg:p-14"
    >
      <div className="relative h-full w-full">
        <Image
          src="/hero-triangle-v2.png"
          alt="Pencil illustration of a writer at a desk, two people in conversation, and a reader with a newspaper"
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain dark:hidden"
        />
        <Image
          src="/hero-triangle-v2-dark.png"
          alt=""
          aria-hidden
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="hidden object-contain dark:block"
        />
      </div>
    </motion.div>
  );
}
