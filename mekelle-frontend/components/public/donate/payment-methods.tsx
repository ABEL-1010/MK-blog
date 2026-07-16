"use client";

import { useState } from "react";
import { Check, Copy, Landmark, Smartphone, Wallet } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Placeholder account details — replace with the real ones (or load from the
// backend) when payments are wired up.
const METHODS = [
  {
    id: "telebirr",
    icon: Smartphone,
    name: "Telebirr",
    hint: "Send to this number",
    value: "+251 92 882 0425",
  },
  {
    id: "cbe",
    icon: Landmark,
    name: "CBE — Commercial Bank of Ethiopia",
    hint: "Account number",
    value: "1000 1234 5678 90",
  },
  {
    id: "paypal",
    icon: Wallet,
    name: "PayPal",
    hint: "For supporters abroad",
    value: "donate@mk-blog.example",
  },
];

export function PaymentMethods() {
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, ""));
      setCopied(id);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 2000);
    } catch {
      toast.error("Couldn't copy. Please copy it manually.");
    }
  }

  return (
    <div className="flex flex-col rounded-2xl border border-border bg-background p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground">
        Payment methods
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Send your gift through any of these, then you&apos;re done.
      </p>

      <ul className="mt-6 flex flex-col gap-3">
        {METHODS.map(({ id, icon: Icon, name, hint, value }) => (
          <li
            key={id}
            className="flex items-center gap-4 rounded-xl border border-border p-4"
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {name}
              </p>
              <p className="text-xs text-muted-foreground">{hint}</p>
              <p className="mt-0.5 font-mono text-sm text-foreground">{value}</p>
            </div>
            <button
              type="button"
              onClick={() => copy(id, value)}
              aria-label={`Copy ${name} details`}
              className={cn(
                "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted",
                copied === id && "border-primary text-primary",
              )}
            >
              {copied === id ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
