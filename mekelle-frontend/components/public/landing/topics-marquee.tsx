"use client";

import Link from "next/link";
import { motion } from "motion/react";

const TOPICS = [
  "Essays",
  "Film",
  "Culture",
  "Ideas",
  "Politics",
  "Books",
  "Music",
  "Memory",
  "Society",
  "Poetry",
];

/**
 * Infinite topic ticker that hands the eye off from the hero into the article
 * sections below. Two identical copies scroll left; animating to -50% lands the
 * second copy exactly where the first began, so the loop is seamless.
 */
export function TopicsMarquee() {
  return (
    <div
      className="relative flex overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
      }}
    >
      <motion.div
        className="flex shrink-0 items-center gap-10 pr-10"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 30, ease: "linear", repeat: Infinity }}
      >
        {[...TOPICS, ...TOPICS].map((topic, i) => (
          <Link
            key={`${topic}-${i}`}
            href={`/articles?topic=${topic.toLowerCase()}`}
            className="group inline-flex items-center gap-10 text-2xl font-medium tracking-tight text-muted-foreground transition-colors hover:text-foreground sm:text-3xl"
          >
            <span className="whitespace-nowrap">{topic}</span>
            <span aria-hidden className="text-primary/70">
              ✦
            </span>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
