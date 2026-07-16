"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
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
      className="mx-auto flex max-w-4xl flex-col items-center text-center"
    >
      {/* Badge */}
      <motion.span
        variants={item}
        className="inline-flex items-center gap-2.5 rounded-full border border-primary/40 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary"
      >
        <span className="grid size-4 place-items-center rounded-full border-2 border-primary">
          <span className="size-1.5 animate-pulse rounded-full bg-primary" />
        </span>
        Reader-first — no paywalls, no noise
      </motion.span>

      {/* Headline */}
      <motion.h1
        variants={item}
        className="mt-8 text-balance font-serif text-[clamp(2.75rem,8vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em] text-foreground"
      >
        Share ideas.
        <br />
        Elevate{" "}
        <span className="relative inline-block bg-linear-to-r from-primary via-orange-400 to-rose-400 bg-clip-text text-transparent after:absolute after:inset-x-0 after:-bottom-1 after:h-[3px] after:rounded-full after:bg-linear-to-r after:from-indigo-500 after:via-primary after:to-rose-400">
          the discourse.
        </span>
      </motion.h1>

      {/* Deck */}
      <motion.p
        variants={item}
        className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9"
      >
        Post your essays, reporting and ideas. In minutes they reach real readers
        across Mekelle and beyond — free to read, easy to write, impossible to
        ignore.
      </motion.p>

      {/* Sub-line */}
      <motion.p
        variants={item}
        className="mt-6 max-w-xl text-pretty text-base leading-7 text-muted-foreground/70"
      >
        The independent home for writers, thinkers and readers who care about
        ideas — not clout.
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
        className="mt-16 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-border/70 pt-6 font-mono text-[0.7rem] uppercase tracking-[0.24em] text-muted-foreground"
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
