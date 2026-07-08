import { HeroContent } from "./hero-content";
import { HeroSlideshow } from "./hero-slideshow";

/**
 * Split hero, "Return to Hope" style: quiet framed statement on the left,
 * full-height looping photography on the right. On small screens the photos
 * sit below the statement at half height.
 */
export default function Hero() {
  return (
    <section className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      {/* Text panel */}
      <div className="relative flex items-center justify-center px-6 py-20 sm:px-10">
        <HeroContent />
      </div>

      {/* Image loop */}
      <div className="relative h-[52svh] min-h-80 lg:h-auto lg:min-h-0">
        <HeroSlideshow />
      </div>
    </section>
  );
}
