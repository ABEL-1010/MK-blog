import { HeroGrid } from "@/components/public/hero-grid";
import { HeroContent, ScrollCue } from "./hero-content";

// Film-grain texture (inline SVG turbulence) — gives the flat background the
// tactile, printed feel of editorial sites without shipping an image.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden">
      {/* Atmosphere: animated grid, edge vignette, film grain */}
      <HeroGrid />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_85%_at_50%_45%,transparent_55%,var(--background))]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] dark:opacity-[0.08]"
        style={{ backgroundImage: GRAIN }}
      />

      {/* Centered statement */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 pb-24 pt-16">
        <HeroContent />
      </div>

      {/* Scroll cue */}
      <div className="relative z-10 flex justify-center pb-8">
        <ScrollCue />
      </div>
    </section>
  );
}
