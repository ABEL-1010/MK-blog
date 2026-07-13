import { HeroContent } from "./hero-content";

/**
 * Typography-first hero. Deliberately image-free and centered — whitespace and
 * type hierarchy carry it. The section is transparent so a background layer
 * (e.g. a React Bits component) can be dropped in behind `HeroContent` later
 * without touching the composition.
 */
export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden px-6 py-24 sm:py-32">
      {/* Background layer slot — add ambient/React Bits background here */}
      <div className="relative z-10 w-full">
        <HeroContent />
      </div>
    </section>
  );
}
