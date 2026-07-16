import { BookOpen, PenLine, Users, type LucideIcon } from "lucide-react";

type Impact = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const IMPACT: Impact[] = [
  {
    icon: PenLine,
    title: "Pay our writers",
    description:
      "Fair pay for the essays, reporting and criticism that take real time to make well.",
  },
  {
    icon: BookOpen,
    title: "Keep it free to read",
    description:
      "Every article stays open — no paywalls, no ads, no selling reader data.",
  },
  {
    icon: Users,
    title: "Grow the community",
    description:
      "Tools, editing and events that help new voices from Mekelle find their readers.",
  },
];

export function DonateImpact() {
  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Where your support goes
          </p>
          <h2 className="mt-6 text-balance font-serif text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-foreground">
            Every Birr has a job.
          </h2>
        </div>

        <ul className="mt-14 grid gap-5 sm:grid-cols-3">
          {IMPACT.map(({ icon: Icon, title, description }) => (
            <li
              key={title}
              className="rounded-2xl border border-border bg-background p-7"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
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
