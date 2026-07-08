"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Loop order requested: hero1 → hero3 → hero4 → hero2.
const IMAGES = ["/hero1.jpg", "/hero3.webp", "/hero4.jpg", "/hero2.jpg"];
const INTERVAL_MS = 5500;

/**
 * Full-bleed crossfading slideshow for the hero's right half.
 * All frames stay mounted (stacked absolutely); the active one fades in and
 * slowly zooms — a quiet Ken Burns, no sliding.
 */
export function HeroSlideshow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % IMAGES.length),
      INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {IMAGES.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          priority={i === 0}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={cn(
            "object-cover [transition-property:opacity,transform] [transition-duration:1400ms,8000ms] [transition-timing-function:ease-in-out,linear]",
            i === index ? "scale-110 opacity-100" : "scale-100 opacity-0",
          )}
        />
      ))}

      {/* Slide markers */}
      <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2">
        {IMAGES.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Show image ${i + 1}`}
            onClick={() => setIndex(i)}
            className={cn(
              "h-0.5 w-8 transition-all duration-500",
              i === index ? "bg-white" : "bg-white/40 hover:bg-white/70",
            )}
          />
        ))}
      </div>
    </div>
  );
}
