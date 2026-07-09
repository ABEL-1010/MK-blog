import { HeroContent } from "./hero-content";
import { HeroIllustration } from "./hero-illustration";

/**
 * Split hero, "Return to Hope" style: quiet framed statement on the left,
 * theme-aware pencil illustration filling the other half. On small screens
 * the illustration sits below the statement at half height.
 */
export default function Hero() {
  return (
    <section className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      {/* Text panel */}
      <div className="relative flex items-center justify-center px-6 py-20 sm:px-10">
        <HeroContent />
      </div>

      {/* Pencil illustration */}
      <div className="relative h-[52svh] min-h-80 lg:h-auto lg:min-h-0">
        <HeroIllustration />
      </div>
    </section>
  );
}
