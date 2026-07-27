"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@daveyplate/better-auth-ui";
import { HeartIcon, ListIcon, UserIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";
import { useMounted } from "@/hooks/use-mounted";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type NavItem = { href: string; label: string };

const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/articles", label: "Articles" },
  { href: "/confessions", label: "Confessions" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/write", label: "Write" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = session?.user;
  const isAdmin = (user as { role?: string } | undefined)?.role?.includes("ADMIN") ?? false;
  const mounted = useMounted();

  // Any signed-in user gets a "Dashboard" link. Admins land in the admin
  // console, everyone else in their personal dashboard. On desktop it lives in
  // the right-corner action cluster (next to the theme toggle); the main nav
  // stays Home / Articles / Write. The mobile sheet still lists it inline.
  // Gate on `mounted` so the server and first client render match (the session
  // is unknown during SSR).
  const dashboardItem: NavItem = { href: isAdmin ? "/admin" : "/dashboard", label: "Dashboard" };
  const signedIn = mounted && Boolean(user);
  const mobileNavItems = signedIn ? [...NAV, dashboardItem] : NAV;

  return (
    <header className="sticky top-4 z-50 mt-4 w-full px-4 sm:px-6">
      <div className="mx-auto grid h-16 w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center rounded-2xl border border-border/50 bg-background/60 px-4 shadow-lg shadow-black/5 backdrop-blur-xl backdrop-saturate-150 supports-backdrop-filter:bg-background/55 sm:px-6">
        <Logo />

        {/* Desktop nav — lives in its own centered grid track, so it stays
            viewport-centered and never overlaps the logo or the actions. */}
        <nav className="hidden items-center justify-self-center gap-8 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative py-2 text-base font-semibold transition-colors after:absolute after:right-0 after:-bottom-0.5 after:left-0 after:h-px after:origin-center after:scale-x-0 after:bg-primary after:transition-transform",
                isActive(pathname, item.href)
                  ? "text-primary after:scale-x-100"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          {/* Donate call-to-action — visible to everyone. */}
          <Button
            asChild
            size="sm"
            className="rounded-full px-4 text-sm font-semibold"
          >
            <Link href="/donate">
              <HeartIcon weight="fill" className="size-4" />
              <span className="hidden sm:inline">Donate</span>
            </Link>
          </Button>

          {/* Dashboard lives here in the right corner (desktop), alongside the
              theme toggle — not in the main nav. */}
          {signedIn && (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className={cn(
                "hidden rounded-full px-4 text-sm font-semibold lg:inline-flex",
                isActive(pathname, dashboardItem.href)
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Link href={dashboardItem.href}>{dashboardItem.label}</Link>
            </Button>
          )}

          <ThemeToggle />

          {/* Auth area — render a stable placeholder until mounted to avoid
              a hydration mismatch on the session-dependent slot. */}
          {!mounted ? (
            <div className="size-9 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <UserButton
              size="icon"
              align="end"
              additionalLinks={[
                {
                  href: "/profile",
                  label: "Profile",
                  icon: <UserIcon className="size-4" />,
                  signedIn: true,
                },
              ]}
              className="ring-1 ring-border"
              classNames={{
                trigger: { base: "rounded-full", avatar: { base: "size-9" } },
                content: { base: "rounded-lg border-border" },
              }}
            />
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden rounded-full px-4 text-sm font-semibold lg:inline-flex"
              >
                <Link href="/auth/sign-in">Sign in</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="hidden rounded-full px-4 text-sm lg:inline-flex"
              >
                <Link href="/auth/sign-up">Sign up</Link>
              </Button>
            </>
          )}

          <MobileNav items={mobileNavItems} pathname={pathname} mounted={mounted} signedIn={Boolean(user)} />
        </div>
      </div>
    </header>
  );
}

function MobileNav({
  items,
  pathname,
  mounted,
  signedIn,
}: {
  items: NavItem[];
  pathname: string;
  mounted: boolean;
  signedIn: boolean;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open navigation menu"
          className="rounded-full text-foreground/80 hover:text-foreground lg:hidden"
        >
          <ListIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(88vw,22rem)] gap-0 p-0">
        <SheetHeader className="border-b border-border/70 px-5 py-4 text-left">
          <Logo />
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <SheetDescription className="sr-only">
            Mobile navigation links for MK-blog.
          </SheetDescription>
        </SheetHeader>

        <nav className="flex flex-1 flex-col gap-1 px-5 py-5">
          {items.map((item) => (
            <SheetClose key={item.href} asChild>
              <Link
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-3 text-base font-semibold transition-colors",
                  isActive(pathname, item.href)
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/80 hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            </SheetClose>
          ))}
        </nav>

        <SheetFooter className="border-t border-border/70 px-5 py-5">
          <SheetClose asChild>
            <Button asChild className="w-full rounded-full">
              <Link href="/donate">
                <HeartIcon weight="fill" className="size-4" />
                Donate
              </Link>
            </Button>
          </SheetClose>
          {mounted && !signedIn && (
            <>
              <SheetClose asChild>
                <Button asChild variant="outline" className="w-full rounded-full">
                  <Link href="/auth/sign-in">Sign in</Link>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button asChild variant="secondary" className="w-full rounded-full">
                  <Link href="/auth/sign-up">Sign up</Link>
                </Button>
              </SheetClose>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
