import type { Metadata } from "next";
import { DonateHero } from "@/components/public/donate/donate-hero";
import { DonationForm } from "@/components/public/donate/donation-form";
import { PaymentMethods } from "@/components/public/donate/payment-methods";
import { DonateImpact } from "@/components/public/donate/donate-impact";

export const metadata: Metadata = {
  title: "Donate · MK-Blog",
  description: "Support MK-Blog — keep serious writing free for every reader.",
};

export default function DonatePage() {
  return (
    <>
      <DonateHero />

      <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8">
        <DonationForm />
        <PaymentMethods />
      </section>

      <DonateImpact />
    </>
  );
}
