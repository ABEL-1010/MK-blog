import { HeroGrid } from "@/components/public/hero-grid";
import { HeroContent } from "./hero-content";
import { TopicsMarquee } from "./topics-marquee";

export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden">
      <HeroGrid />

      {/* Statement */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 sm:px-6">
        <HeroContent />
      </div>

      {/* Full-bleed topic ticker that leads into the article sections below */}
      <div className="relative z-10 border-t border-border/60 py-5 backdrop-blur-[2px]">
        <TopicsMarquee />
      </div>
    </section>
  );
}
