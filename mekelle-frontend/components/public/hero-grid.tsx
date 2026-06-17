"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  type MotionValue,
} from "motion/react";

const GRID_SIZE = 12;
const SPEED = 0.4;

function GridPattern({
  offsetX,
  offsetY,
}: {
  offsetX: MotionValue<number>;
  offsetY: MotionValue<number>;
}) {
  return (
    <svg className="h-full w-full">
      <defs>
        <motion.pattern
          id="hero-grid-pattern"
          width={GRID_SIZE}
          height={GRID_SIZE}
          patternUnits="userSpaceOnUse"
          x={offsetX}
          y={offsetY}
        >
          <path
            d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-muted-foreground"
          />
        </motion.pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hero-grid-pattern)" />
    </svg>
  );
}

/** Infinite scrolling grid background with a cursor-revealed active layer. */
export function HeroGrid() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);

  // Scroll the grid forever (wraps at one tile so it looks infinite).
  useAnimationFrame(() => {
    offsetX.set((offsetX.get() + SPEED) % GRID_SIZE);
    offsetY.set((offsetY.get() + SPEED) % GRID_SIZE);
  });

  // Window-level tracking so the buttons/links above stay clickable.
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };
    window.addEventListener("mousemove", handle);
    return () => window.removeEventListener("mousemove", handle);
  }, [mouseX, mouseY]);

  const maskImage = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, black, transparent)`;

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base grid (always faintly visible) */}
      <div className="absolute inset-0 opacity-[0.06]">
        <GridPattern offsetX={offsetX} offsetY={offsetY} />
      </div>

      {/* Active grid revealed around the cursor */}
      <motion.div
        className="absolute inset-0 opacity-40"
        style={{ maskImage, WebkitMaskImage: maskImage }}
      >
        <GridPattern offsetX={offsetX} offsetY={offsetY} />
      </motion.div>

      {/* Soft depth */}
      <div className="absolute right-[-15%] top-[-20%] h-[45%] w-[45%] rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-[-25%] left-[-15%] h-[45%] w-[45%] rounded-full bg-primary/5 blur-[120px]" />
    </div>
  );
}
