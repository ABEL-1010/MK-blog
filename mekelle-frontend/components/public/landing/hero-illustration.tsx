"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

/**
 * Theme-aware pencil illustration for the hero's image half: three vignettes
 * (a writer at a desk, two people in conversation, a reader with a paper).
 * Both PNGs have transparent backgrounds, so they sit directly on the page
 * background; class-based dark mode picks the matching line color — dark
 * strokes in light theme, white strokes in dark theme.
 *
 * On top sits an animated SVG "thread of ideas": a dotted amber loop drawn
 * through the three vignettes (pen → conversation → newspaper) with a spark
 * traveling along it — ideas written, discussed, read, and written again.
 * The SVG shares the PNG's 1250×1450 coordinate space and letterboxes the
 * same way as `object-contain`, so the path stays glued to the drawing at
 * any size.
 */

const VIEW_W = 1250;
const VIEW_H = 1450;

// Closed loop: writer's pen → the conversation → the reader's paper → back.
const THREAD =
  "M 315 665 C 430 380, 700 235, 960 245 C 1195 360, 1175 770, 1005 1050 C 845 1300, 425 1160, 315 665";

// Where the thread touches each vignette.
const NODES = [
  { x: 315, y: 665, delay: 0 }, // the writer's pen
  { x: 960, y: 245, delay: 0.8 }, // the conversation
  { x: 1005, y: 1050, delay: 1.6 }, // the reader's paper
];

function IdeaThread() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-primary"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.1, duration: 1.2 }}
    >
      {/* Dotted pencil loop, slowly flowing around the circuit */}
      <motion.path
        d={THREAD}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="2 18"
        opacity={0.65}
        animate={reduceMotion ? undefined : { strokeDashoffset: [0, -100] }}
        transition={{ duration: 4, ease: "linear", repeat: Infinity }}
      />

      {/* A node at each vignette: steady dot + rippling ring */}
      {NODES.map((node) => (
        <g key={`${node.x}-${node.y}`}>
          <circle cx={node.x} cy={node.y} r={6} fill="currentColor" opacity={0.9} />
          {!reduceMotion && (
            <motion.circle
              cx={node.x}
              cy={node.y}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              initial={{ r: 8, opacity: 0 }}
              animate={{ r: [8, 30], opacity: [0.55, 0] }}
              transition={{
                duration: 2.6,
                repeat: Infinity,
                repeatDelay: 0.4,
                delay: node.delay,
                ease: "easeOut",
              }}
            />
          )}
        </g>
      ))}

      {/* The idea itself, traveling the loop (native SMIL — no JS per frame) */}
      {!reduceMotion && (
        <circle r={7} fill="currentColor">
          <animateMotion dur="10s" repeatCount="indefinite" path={THREAD} />
        </circle>
      )}
    </motion.svg>
  );
}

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
        <IdeaThread />
      </div>
    </motion.div>
  );
}
