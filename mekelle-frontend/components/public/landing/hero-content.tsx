"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion, type Variants } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.15 } },
};

const fade: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: EASE } },
};

/** Two thin offset decagons — the layered geometric frame around the title. */
function PolygonFrame() {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full text-foreground/50"
    >
      <polygon
        points="50,2 78.2,11.2 95.7,35.2 95.7,64.8 78.2,88.8 50,98 21.8,88.8 4.3,64.8 4.3,35.2 21.8,11.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.35"
      />
      <polygon
        points="64.8,4.3 88.8,21.8 98,50 88.8,78.2 64.8,95.7 35.2,95.7 11.2,78.2 2,50 11.2,21.8 35.2,4.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.35"
        opacity="0.55"
      />
    </svg>
  );
}

export function HeroContent() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex w-full max-w-md flex-col items-center"
    >
      {/* Framed title */}
      <motion.div
        variants={fade}
        className="relative flex aspect-square w-full max-w-[24rem] items-center justify-center"
      >
        <PolygonFrame />
        <h1 className="flex flex-col items-center gap-3 text-center font-serif text-[1.35rem] font-normal uppercase leading-none tracking-[0.42em] text-foreground sm:text-2xl">
          <span>Share</span>
          <span>Ideas</span>
          <span>
            Elevate<span className="text-primary">.</span>
          </span>
        </h1>
      </motion.div>

      {/* Justified deck, editorial-print style */}
      <motion.p
        variants={fade}
        className="mt-2 max-w-sm text-justify font-serif text-[0.95rem] leading-7 text-muted-foreground"
      >
        MK-Blog is a minimalist home for serious writing from Mekelle. Ideas
        breathe here, thoughts find refuge, and deep thinking is protected.
        Essays, film, culture and the weight of quiet ideas — written with
        absolute focus, read without distraction. This is that story.
      </motion.p>

      {/* Quiet letterspaced actions */}
      <motion.div
        variants={fade}
        className="mt-10 flex items-center gap-10 text-[0.72rem] font-semibold uppercase tracking-[0.3em]"
      >
        <Link
          href="/articles"
          className="border-b border-foreground/60 pb-1.5 text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Start reading
        </Link>
        <Link
          href="/write"
          className="border-b border-transparent pb-1.5 text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
        >
          Write
        </Link>
      </motion.div>

      {/* Scroll cue pinned to the panel's foot */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-muted-foreground"
      >
        <span className="text-[0.62rem] font-semibold uppercase tracking-[0.34em]">
          Scroll down
        </span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="size-4" strokeWidth={1.5} />
        </motion.span>
      </motion.div>
    </motion.div>
  );
}
