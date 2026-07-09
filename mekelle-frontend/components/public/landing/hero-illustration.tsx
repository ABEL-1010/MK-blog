"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

/**
 * Theme-aware pencil illustration for the hero's image half.
 *
 * The original artwork (public/hero-triangle-v2*.png, 1250×1450) is a single
 * flat PNG, so the figures can't move independently. It was therefore split
 * into three transparent cutouts (writer / talkers / reader) which are
 * recomposed here at their exact original coordinates — and each vignette
 * floats up and down on its own rhythm, so the drawing quietly breathes.
 *
 * Positions/sizes are percentages of the original 1250×1450 canvas; the
 * wrapper keeps that aspect ratio, so the composition matches the source
 * art at any size. Dark mode swaps each cutout for its white-stroke twin.
 */

// left/top/width as % of the 1250×1450 source canvas; w/h are the cutout's
// pixel dimensions (for next/image). Each floats with its own timing.
const VIGNETTES = [
  {
    name: "writer",
    alt: "Pencil illustration of a writer at a desk",
    left: 0, top: 28.97, width: 35.2,
    w: 440, h: 580,
    float: 7, duration: 5.2, delay: 0,
  },
  {
    name: "talkers",
    alt: "Pencil illustration of two people in conversation",
    left: 58.4, top: 0, width: 41.6,
    w: 520, h: 670,
    float: 9, duration: 6.4, delay: 0.9,
  },
  {
    name: "reader",
    alt: "Pencil illustration of a woman reading a newspaper",
    left: 60.8, top: 62.07, width: 27.2,
    w: 340, h: 550,
    float: 6, duration: 5.7, delay: 1.7,
  },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

export function HeroIllustration() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-10 lg:p-14">
      {/* Keeps the source canvas's aspect ratio so % positions line up */}
      <div
        className="relative max-w-full"
        style={{ aspectRatio: "1250 / 1450", height: "100%" }}
      >
        {VIGNETTES.map((v, i) => (
          <motion.div
            key={v.name}
            className="absolute"
            style={{ left: `${v.left}%`, top: `${v.top}%`, width: `${v.width}%` }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE, delay: 0.35 + i * 0.25 }}
          >
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -v.float, 0] }}
              transition={{
                duration: v.duration,
                delay: v.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Light-theme cutout (dark strokes) */}
              <Image
                src={`/hero-${v.name}.png`}
                alt={v.alt}
                width={v.w}
                height={v.h}
                priority
                className="h-auto w-full dark:hidden"
              />
              {/* Dark-theme cutout (white strokes) */}
              <Image
                src={`/hero-${v.name}-dark.png`}
                alt=""
                aria-hidden
                width={v.w}
                height={v.h}
                priority
                className="hidden h-auto w-full dark:block"
              />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
