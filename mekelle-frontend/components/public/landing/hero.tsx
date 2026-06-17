import Link from "next/link";
import { AuthorsLoop } from "@/components/public/authors-loop";
import { HeroGrid } from "@/components/public/hero-grid";
import { HeroHeading } from "@/components/public/hero-heading";

export default function Hero() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-6 py-32">
      <HeroGrid />
      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-1 py-1.5 text-xs font-semibold uppercase tracking-widest text-foreground/80 backdrop-blur">
          <span className="size-1.5 animate-pulse rounded-full bg-orange-500" />
          Build future
          <span className="size-1.5 animate-pulse rounded-full bg-orange-500" />
        </span>
        <HeroHeading text="Share ideas, elevate the discourse." />
        <p className="max-w-xl text-pretty text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          MK Blog is a sanctuary for writers in mental exile — a minimalist home where ideas breathe, thoughts find refuge, and deep thinking is protected.
Write with absolute focus. Read without distraction. Collaborate with fellow exiles who understand the weight of ideas.
        </p>
        <div className="flex flex-col gap-4 text-base font-medium sm:flex-row">
          <Link
            href="/articles"
            className="flex h-12 items-center justify-center rounded-full bg-foreground px-6 text-background transition-colors hover:bg-[#383838] dark:hover:bg-[#ccc]"
          >
            Start reading
          </Link>
          <Link
            href="/write"
            className="flex h-12 items-center justify-center rounded-full border border-solid border-black/8 px-6 transition-colors hover:border-transparent hover:bg-black/4 dark:border-white/15 dark:hover:bg-[#1a1a1a]"
          >
            Write
          </Link>
        </div>

        <AuthorsLoop />
      </div>
    </section>
  );
}
