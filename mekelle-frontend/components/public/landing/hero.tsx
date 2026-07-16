import { HeroContent } from "./hero-content";

/**
 * Typography-first hero with an ambient warm glow behind the statement — dark
 * and dramatic in dark theme, soft and light in light theme. The glow layer is
 * self-contained, so a richer background (e.g. a React Bits component) can be
 * dropped in behind `HeroContent` later.
 */
export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden px-6 py-24 sm:py-28">
      {/* Ambient glow — replace/augment with a React Bits background later */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-12%] h-[36rem] w-[56rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[130px]" />
        <div className="absolute left-[6%] top-[12%] h-[22rem] w-[22rem] rounded-full bg-amber-500/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,transparent_45%,var(--background))]" />
      </div>

      <div className="relative z-10 w-full">
        <HeroContent />
      </div>
    </section>
  );
}
