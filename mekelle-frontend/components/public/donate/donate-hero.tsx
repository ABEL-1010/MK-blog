import { HeartIcon } from "@phosphor-icons/react/dist/ssr";

const STATS = [
  { value: "100%", label: "Goes to writers & platform" },
  { value: "Free", label: "Every article, for every reader" },
  { value: "Local", label: "Rooted in Mekelle" },
];

export function DonateHero() {
  return (
    <section className="border-b border-border/70">
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-28">
        <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HeartIcon weight="fill" className="size-3.5" />
          </span>
          Support MK-Blog
        </p>

        <h1 className="mt-6 text-balance font-serif text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-[1.05] tracking-[-0.02em] text-foreground">
          Help keep ideas <em className="italic text-primary">free</em>.
        </h1>

        <p className="mx-auto mt-6 max-w-[48ch] text-pretty text-lg leading-8 text-muted-foreground">
          MK-Blog runs on the belief that serious writing should be open to
          everyone. Your support pays our writers, keeps the platform running,
          and keeps every essay free to read — no paywalls, no ads.
        </p>

        <dl className="mx-auto mt-12 grid max-w-xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="bg-background px-5 py-6">
              <dt className="font-serif text-2xl font-medium text-foreground">
                {stat.value}
              </dt>
              <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
