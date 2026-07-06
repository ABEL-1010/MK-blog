import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Logo } from "./logo";

const CONTACT_PHONE = "+251928820425";

const LINKS = [
  {
    title: "Explore",
    items: [
      { href: "/articles", label: "Articles" },
      { href: "/editorial", label: "Editorial" },
      { href: "/authors", label: "Authors" },
    ],
  },
  {
    title: "Account",
    items: [
      { href: "/auth/sign-in", label: "Sign in" },
      { href: "/auth/sign-up", label: "Sign up" },
      { href: "/write", label: "Write" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer id="footer" className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_1fr_1fr_1fr] lg:gap-16">
          <div className="max-w-md">
            <Logo />
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              A minimalist platform for deep reading and focused writing. Share
              ideas, elevate the discourse.
            </p>
            <Link
              href="/auth/sign-up"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground/90"
            >
              Get started
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {LINKS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-sm font-semibold uppercase tracking-widest text-foreground">
                {col.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {col.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div aria-label="Contacts">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-foreground">
              Contacts
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`tel:${CONTACT_PHONE}`}
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Phone className="size-4 shrink-0" />
                  {CONTACT_PHONE}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} MK-blog. All rights reserved.</p>
          <p>Built for readers and writers.</p>
        </div>
      </div>
    </footer>
  );
}
