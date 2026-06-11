import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Logo } from "./logo"

const LINKS = [
  {
    title: "Platform",
    items: [
      { href: "/tokenomics", label: "Tokenomics" },
      { href: "/roadmap", label: "Roadmap" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/auth/sign-in", label: "Sign in" },
      { href: "/auth/sign-up", label: "Register" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
]

const SIGNALS = [
  { label: "Network", value: "Base ecosystem" },
  { label: "Supply", value: "888,888,888 capped" },
  { label: "Structure", value: "Swiss-built" },
]

export function SiteFooter() {
  return (
    <footer
      id="footer"
      className="relative overflow-hidden border-t bg-[linear-gradient(180deg,color-mix(in_oklch,var(--primary)_5%,transparent)_0%,transparent_45%)]"
    >
      <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-10 grid gap-3 border-b pb-8 sm:grid-cols-3">
          {SIGNALS.map((signal) => (
            <div
              key={signal.label}
              className="border border-border/70 bg-card/55 px-4 py-3 backdrop-blur dark:bg-white/[0.03]"
            >
              <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                {signal.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {signal.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_1fr_1fr] lg:gap-16">
          <div className="max-w-md">
            <Logo />
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              PTGR Token brings onboarding, token insights, and investor access
              into one focused platform.
            </p>
            <Link
              href="/auth/sign-up"
              className="mt-6 inline-flex h-10 items-center gap-2 border border-primary/35 bg-primary/10 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Get started
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {LINKS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-sm font-semibold tracking-[0.18em] text-foreground uppercase">
                {col.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {col.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} PTGR Token. All rights reserved.
          </p>
          <p>Made in Switzerland. Built for digital-asset investors.</p>
        </div>
      </div>
    </footer>
  )
}
