"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

// A slow, confident cascade — eyebrow, headline, deck, actions.
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 1.0, ease: EASE } },
};

export function HeroContent() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex w-full max-w-4xl flex-col items-center text-center"
    >
      {/* Framed small-caps eyebrow — the cinematic "chapter marker" */}
      <motion.span
        variants={rise}
        className="inline-flex items-center gap-3 border border-border/80 bg-background/70 px-5 py-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-foreground/70 backdrop-blur"
      >
        MK-Blog · Mekelle · Est. 2026
      </motion.span>

      {/* Display serif statement */}
      <motion.h1
        variants={rise}
        className="mt-10 text-balance font-serif text-[clamp(3rem,8.5vw,6.75rem)] font-medium leading-[1.04] tracking-[-0.015em] text-foreground"
      >
        Share ideas, elevate the{" "}
        <em className="italic text-primary">discourse</em>.
      </motion.h1>

      {/* Deck */}
      <motion.p
        variants={rise}
        className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground"
      >
        A minimalist home for serious writing — where ideas breathe, thoughts
        find refuge, and deep thinking is protected.
      </motion.p>

      {/* Squared, letter-spaced CTAs */}
      <motion.div
        variants={rise}
        className="mt-12 flex flex-col items-center gap-4 sm:flex-row"
      >
        <Link
          href="/articles"
          className="inline-flex h-14 items-center justify-center bg-foreground px-10 text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-background transition-colors hover:bg-foreground/85"
        >
          Start reading
        </Link>
        <Link
          href="/write"
          className="inline-flex h-14 items-center justify-center border border-foreground/25 bg-background/50 px-10 text-[0.8rem] font-semibold uppercase tracking-[0.22em] text-foreground backdrop-blur transition-colors hover:border-foreground/60"
        >
          Write
        </Link>
      </motion.div>
    </motion.div>
  );
}

/** "Scroll to explore" cue pinned at the hero's foot, Thorgal-style. */
export function ScrollCue() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.4, duration: 1 }}
      className="pointer-events-none flex flex-col items-center gap-3"
    >
      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
        Scroll to explore
      </span>
      <span className="relative h-10 w-px overflow-hidden bg-border">
        <motion.span
          className="absolute left-0 top-0 h-4 w-px bg-foreground/70"
          animate={{ y: [-16, 40] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
    </motion.div>
  );
}
