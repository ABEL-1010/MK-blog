"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

const SECTIONS = ["Essays", "Film", "Culture", "Ideas", "Confessions"];

export function HeroContent() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={reduceMotion ? undefined : container}
      initial={reduceMotion ? undefined : "hidden"}
      animate={reduceMotion ? undefined : "show"}
      className="mx-auto flex max-w-3xl flex-col items-center text-center"
    >
      {/* Eyebrow */}
      <motion.p
        variants={item}
        className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground"
      >
        <span className="size-1.5 rounded-full bg-primary" />
        MK-Blog · Mekelle
      </motion.p>

      {/* Headline */}
      <motion.h1
        variants={item}
        className="mt-8 text-balance font-serif text-[clamp(2.75rem,6vw,5rem)] font-medium leading-[1.04] tracking-[-0.02em] text-foreground"
      >
        Share ideas, elevate
        <br className="hidden sm:block" /> the{" "}
        <em className="italic text-primary">discourse</em>.
      </motion.h1>

      {/* Deck */}
      <motion.p
        variants={item}
        className="mt-7 max-w-[46ch] text-pretty text-lg leading-8 text-muted-foreground"
      >
        A minimalist home for essays, film and culture — where ideas breathe,
        thoughts find refuge, and deep thinking is protected.
      </motion.p>

      {/* Actions */}
      <motion.div
        variants={item}
        className="mt-10 flex flex-col items-center gap-x-8 gap-y-4 sm:flex-row"
      >
        <Link
          href="/articles"
          className="inline-flex h-12 items-center justify-center rounded-full bg-foreground px-8 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
        >
          Start reading
        </Link>
        <Link
          href="/write"
          className="text-sm font-medium text-foreground underline decoration-border underline-offset-[6px] transition-colors hover:decoration-primary"
        >
          Start writing
        </Link>
      </motion.div>

      {/* Meta rule */}
      <motion.div
        variants={item}
        className="mt-16 flex items-center gap-4 border-t border-border/70 pt-6 font-mono text-[0.7rem] uppercase tracking-[0.24em] text-muted-foreground"
      >
        {SECTIONS.map((section, i) => (
          <span key={section} className="flex items-center gap-4">
            {i > 0 && <span className="size-1 rounded-full bg-border" />}
            <Link
              href={`/articles?topic=${section.toLowerCase()}`}
              className="transition-colors hover:text-foreground"
            >
              {section}
            </Link>
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
}
