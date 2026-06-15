import Link from "next/link";
import { AuthorsLoop } from "@/components/public/authors-loop";
import { HeroHeading } from "@/components/public/hero-heading";

export default function Hero() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-32">
      <div className="flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        <HeroHeading text="Share ideas, elevate the discourse." />
        <p className="max-w-xl text-pretty text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Lumina is a minimalist platform designed for deep reading and focused
          writing. Collaborate seamlessly with remote teams, eliminate
          bottlenecks with real-time document synchronization, and publish your
          best work.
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
