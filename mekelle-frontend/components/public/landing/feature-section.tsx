import {
  Feather,
  HandCoins,
  LineChart,
  MessagesSquare,
  Sprout,
  Users,
  type LucideIcon,
} from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const FEATURES: Feature[] = [
  {
    icon: Feather,
    title: "A distraction-free editor",
    description:
      "Rich formatting, images and code in a clean writing surface built for long-form thought — not toolbars.",
  },
  {
    icon: Users,
    title: "Reach real readers",
    description:
      "Publish into a growing community and get discovered through featured, latest and most-read.",
  },
  {
    icon: LineChart,
    title: "Understand your impact",
    description:
      "Views and engagement on every piece, so you know which ideas land and which fall quiet.",
  },
  {
    icon: HandCoins,
    title: "Earn from your work",
    description:
      "Accept support from readers who value what you write — direct, with no middlemen.",
  },
  {
    icon: MessagesSquare,
    title: "Spark real conversation",
    description:
      "Threaded comments connect writers and readers around every article, not a feed of noise.",
  },
  {
    icon: Sprout,
    title: "Build a nation of ideas",
    description:
      "Serious writing from Mekelle — a home for culture, memory and the discourse that shapes us.",
  },
];

export function FeatureSection() {
  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Why write here
          </p>
          <h2 className="mt-6 text-balance font-serif text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-foreground">
            Everything a writer needs, nothing they don&apos;t.
          </h2>
          <p className="mx-auto mt-5 max-w-[48ch] text-pretty text-lg leading-8 text-muted-foreground">
            A quiet, focused home for ideas — from the first draft to the readers
            it reaches.
          </p>
        </div>

        {/* Cards */}
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <li
              key={title}
              className="group rounded-2xl border border-border bg-background p-7 transition-colors hover:border-foreground/25 hover:bg-muted/40"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-[0.95rem] leading-7 text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
