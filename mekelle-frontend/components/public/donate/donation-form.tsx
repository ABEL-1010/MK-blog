"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Frequency = "once" | "monthly";

const PRESETS = [100, 250, 500, 1000];

export function DonationForm() {
  const [frequency, setFrequency] = useState<Frequency>("once");
  const [preset, setPreset] = useState<number | null>(250);
  const [custom, setCustom] = useState("");

  // The effective amount is the custom field when filled, else the chosen preset.
  const amount = custom.trim() ? Number(custom) : preset;
  const valid = typeof amount === "number" && Number.isFinite(amount) && amount > 0;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!valid) {
      toast.error("Please choose or enter a donation amount.");
      return;
    }
    // Backend wired later — for now confirm the selection and point to methods.
    toast.success(
      `Thank you! ${amount} Br ${
        frequency === "monthly" ? "monthly" : "one-time"
      } — choose a payment method below to complete it.`,
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col rounded-2xl border border-border bg-background p-6 sm:p-8"
    >
      <h2 className="font-serif text-2xl font-medium tracking-tight text-foreground">
        Make a donation
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Give once or support us every month.
      </p>

      {/* Frequency */}
      <div className="mt-6 grid grid-cols-2 gap-1 rounded-full border border-border p-1">
        {(["once", "monthly"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFrequency(option)}
            aria-pressed={frequency === option}
            className={cn(
              "rounded-full py-2 text-sm font-semibold transition-colors",
              frequency === option
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option === "once" ? "One-time" : "Monthly"}
          </button>
        ))}
      </div>

      {/* Presets */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PRESETS.map((value) => {
          const active = !custom.trim() && preset === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => {
                setPreset(value);
                setCustom("");
              }}
              aria-pressed={active}
              className={cn(
                "rounded-xl border py-3 text-center text-sm font-semibold transition-colors",
                active
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {value} Br
            </button>
          );
        })}
      </div>

      {/* Custom amount */}
      <div className="relative mt-3">
        <Input
          type="number"
          min={1}
          inputMode="numeric"
          placeholder="Other amount"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          className="h-12 rounded-xl pl-4 pr-12 text-base"
          aria-label="Custom amount in Birr"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
          Br
        </span>
      </div>

      <Button
        type="submit"
        disabled={!valid}
        className="mt-6 h-12 rounded-full text-sm font-semibold"
      >
        {valid
          ? `Donate ${amount} Br${frequency === "monthly" ? " / month" : ""}`
          : "Choose an amount"}
      </Button>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Secure payment details are shown after you continue.
      </p>
    </form>
  );
}
