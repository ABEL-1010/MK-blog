"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, type Variants } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

// One parent orchestrates the whole entrance so the meta, headline lines,
// deck and CTAs cascade in sequence.
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

// Headline lines rise up from behind a clip mask (the signature kinetic move).
const lineUp: Variants = {
  hidden: { y: "115%" },
  show: { y: 0, transition: { duration: 0.95, ease: EASE } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

// The statement, broken into lines. The last word is set in serif italic and
// the brand amber — the editorial accent against the tight grotesk above it.
const LINES: { text: string; serif?: boolean }[] = [
  { text: "Share ideas," },
  { text: "elevate the" },
  { text: "discourse.", serif: true },
];

export function HeroContent() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-1 flex-col justify-center py-10"
    >
      {/* Masthead meta */}
      <motion.div
        variants={fadeUp}
        className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-muted-foreground"
      >
        <span className="inline-flex items-center gap-2 text-foreground/80">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" />
          A writers&apos; sanctuary
        </span>
        <span aria-hidden className="h-px w-8 bg-border" />
        <span className="hidden sm:inline">Mekelle · Est. 2026</span>
      </motion.div>

      {/* Kinetic statement */}
      <h1 className="mt-8 font-sans text-[clamp(2.75rem,11.5vw,10rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
        {LINES.map((line) => (
          <span key={line.text} className="block overflow-hidden py-[0.06em]">
            <motion.span
              variants={lineUp}
              className={
                line.serif
                  ? "block font-serif font-normal italic text-primary"
                  : "block"
              }
            >
              {line.text}
            </motion.span>
          </span>
        ))}
      </h1>

      {/* Deck + actions */}
      <motion.div variants={fadeUp} className="mt-10 max-w-xl">
        <p className="text-pretty text-lg leading-8 text-muted-foreground">
          A minimalist home for writers in mental exile — where ideas breathe,
          thoughts find refuge, and deep thinking is protected.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            href="/articles"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-foreground pl-6 pr-5 text-base font-medium text-background transition-colors hover:bg-foreground/90"
          >
            Start reading
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/write"
            className="text-base font-medium text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            or start writing
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
