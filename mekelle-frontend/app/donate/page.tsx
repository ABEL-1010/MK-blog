import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { DonationForm } from "@/components/public/donate/donation-form";
import { PaymentMethods } from "@/components/public/donate/payment-methods";
import { DonateImpact } from "@/components/public/donate/donate-impact";

export const metadata: Metadata = {
  title: "Donate · MK-Blog",
  description: "Support MK-Blog — keep serious writing free for every reader.",
};

export default function DonatePage() {
  return (
    <div className="min-h-svh bg-background">
      {/* Minimal bar — no site nav here, just brand + a close button that
          returns to the homepage. */}
      <div className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            MK-blog
          </Link>
          <Link
            href="/"
            aria-label="Close and return to home"
            className="inline-flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-5" />
          </Link>
        </div>
      </div>

      {/* Donation section first */}
      <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-8">
        <DonationForm />
        <PaymentMethods />
      </section>

      <DonateImpact />
    </div>
  );
}
