"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      // TODO: POST { email } to the subscribe endpoint once it exists.
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast.success("You're in — the best stories, every week.");
      setEmail("");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            The weekly read
          </p>
          <h2 className="mt-6 text-balance font-serif text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-foreground">
            Get the best stories, weekly.
          </h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-pretty text-lg leading-8 text-muted-foreground">
            One quiet email. The essays, film and culture worth your time — no
            noise, no spam.
          </p>

          <form
            onSubmit={onSubmit}
            className="mx-auto mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={submitting}
              className="h-12 flex-1 rounded-full px-5 text-base"
            />
            <Button
              type="submit"
              disabled={submitting}
              className="h-12 rounded-full px-7 text-sm font-medium"
            >
              {submitting ? "Subscribing…" : "Subscribe"}
            </Button>
          </form>

          <p className="mt-4 text-xs text-muted-foreground">
            Unsubscribe anytime. We&apos;ll never share your email.
          </p>
        </div>
      </div>
    </section>
  );
}
