"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

/**
 * Theme-aware pencil illustration for the hero's image half: three vignettes
 * (a writer at a desk, two people in conversation, a reader with a paper).
 * Both PNGs have transparent backgrounds, so they sit directly on the page
 * background; class-based dark mode picks the matching line color.
 *
 * Overlaid is an annotated circuit — the life of an article. Three hairline
 * connectors draw themselves between the vignettes in order (01 Write →
 * 02 Discuss → 03 Read), each stop marked with a square node and a small
 * mono label, while a tiny sheet of paper travels the loop: the article
 * moving from its writer, through the conversation, to its reader.
 *
 * The SVG shares the PNGs' 1250×1450 pixel space and letterboxes exactly
 * like `object-contain`, so every coordinate stays glued to the drawing.
 */

const VIEW_W = 1250;
const VIEW_H = 1450;

// The three legs of the circuit, drawn in narrative order.
const SEGMENTS = [
  "M 315 665 C 430 380, 700 235, 960 245", // writer → conversation
  "M 960 245 C 1195 360, 1175 770, 1005 1050", // conversation → reader
  "M 1005 1050 C 845 1300, 425 1160, 315 665", // reader → back to the writer
];

// Same circuit as one closed path, for the traveling sheet.
const LOOP =
  "M 315 665 C 430 380, 700 235, 960 245 C 1195 360, 1175 770, 1005 1050 C 845 1300, 425 1160, 315 665";

const STOPS: {
  x: number;
  y: number;
  label: string;
  lx: number;
  ly: number;
  anchor: "start" | "end";
}[] = [
  { x: 315, y: 665, label: "01 · WRITE", lx: 352, ly: 648, anchor: "start" },
  { x: 960, y: 245, label: "02 · DISCUSS", lx: 916, ly: 230, anchor: "end" },
  { x: 1005, y: 1050, label: "03 · READ", lx: 960, ly: 1034, anchor: "end" },
];

/** A small sheet of paper — border, title line in amber, two body lines. */
function TravelingSheet() {
  return (
    <g>
      <animateMotion dur="12s" repeatCount="indefinite" path={LOOP} />
      <rect
        x={-19}
        y={-24}
        width={38}
        height={48}
        rx={3}
        strokeWidth={2.5}
        className="fill-background stroke-primary"
      />
      <line x1={-10} y1={-12} x2={10} y2={-12} strokeWidth={3.5} strokeLinecap="round" className="stroke-primary" />
      <line x1={-10} y1={0} x2={10} y2={0} strokeWidth={2.5} strokeLinecap="round" className="stroke-muted-foreground/80" />
      <line x1={-10} y1={11} x2={3} y2={11} strokeWidth={2.5} strokeLinecap="round" className="stroke-muted-foreground/80" />
    </g>
  );
}

function IdeaCircuit() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.9, duration: 0.8 }}
    >
      {/* Hairline connectors, drawing in one after another */}
      {SEGMENTS.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          fill="none"
          strokeWidth={1.75}
          className="stroke-foreground/25"
          initial={reduceMotion ? undefined : { pathLength: 0 }}
          animate={reduceMotion ? undefined : { pathLength: 1 }}
          transition={{ duration: 1.1, delay: 1.1 + i * 0.75, ease: "easeInOut" }}
        />
      ))}

      {/* Square markers + step labels, appearing as their leg completes */}
      {STOPS.map((stop, i) => (
        <motion.g
          key={stop.label}
          initial={reduceMotion ? undefined : { opacity: 0 }}
          animate={reduceMotion ? undefined : { opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.0 + i * 0.75 }}
        >
          <rect
            x={stop.x - 8}
            y={stop.y - 8}
            width={16}
            height={16}
            rx={3}
            className="fill-primary"
          />
          <rect
            x={stop.x - 14}
            y={stop.y - 14}
            width={28}
            height={28}
            rx={6}
            fill="none"
            strokeWidth={1.5}
            className="stroke-primary/35"
          />
          <text
            x={stop.lx}
            y={stop.ly}
            textAnchor={stop.anchor}
            fontSize={27}
            letterSpacing={4}
            className="fill-muted-foreground font-mono"
          >
            {stop.label}
          </text>
        </motion.g>
      ))}

      {/* The article itself, making its rounds */}
      {!reduceMotion && <TravelingSheet />}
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
        <IdeaCircuit />
      </div>
    </motion.div>
  );
}
