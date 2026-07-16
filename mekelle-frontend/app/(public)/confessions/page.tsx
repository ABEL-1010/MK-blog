"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Confession = {
  id: string;
  text: string;
  author: string;
  time: string;
};

const MAX = 500;

// Seed content until the backend exists. New submissions are prepended locally.
const SEED: Confession[] = [
  {
    id: "seed-1",
    text: "I pretend to have read half the books on my shelf. Every time someone mentions one, I nod like an old friend.",
    author: "Anonymous",
    time: "2h ago",
  },
  {
    id: "seed-2",
    text: "I moved back to Mekelle expecting to feel like a stranger. Instead the city remembered me before I remembered it.",
    author: "Anonymous",
    time: "6h ago",
  },
  {
    id: "seed-3",
    text: "I write long messages, then delete them and send 'ok'. The unsent drafts are the truest things I've ever written.",
    author: "Anonymous",
    time: "1d ago",
  },
];

export default function ConfessionsPage() {
  const [text, setText] = useState("");
  const [items, setItems] = useState<Confession[]>(SEED);
  const [submitting, setSubmitting] = useState(false);

  const remaining = MAX - text.length;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    if (!value) {
      toast.error("Write something first.");
      return;
    }

    setSubmitting(true);
    // TODO: POST { text } to the confessions endpoint once it exists.
    setItems((prev) => [
      { id: crypto.randomUUID(), text: value, author: "Anonymous", time: "Just now" },
      ...prev,
    ]);
    setText("");
    setSubmitting(false);
    toast.success("Your confession has been shared, anonymously.");
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6 sm:py-20">
      {/* Intro */}
      <div className="text-center">
        <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          Confessions
        </p>
        <h1 className="mt-6 text-balance font-serif text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.02em] text-foreground">
          Say the quiet part.
        </h1>
        <p className="mx-auto mt-5 max-w-[44ch] text-pretty text-lg leading-8 text-muted-foreground">
          An anonymous corner of MK-Blog. No names, no profiles — just the things
          people carry and rarely say out loud.
        </p>
      </div>

      {/* Composer */}
      <form
        onSubmit={onSubmit}
        className="mt-12 rounded-2xl border border-border bg-background p-5 sm:p-6"
      >
        <label htmlFor="confession" className="sr-only">
          Your confession
        </label>
        <Textarea
          id="confession"
          rows={4}
          maxLength={MAX}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Get it off your chest…"
          className="min-h-28 resize-none border-0 bg-transparent p-0 text-base shadow-none focus-visible:ring-0"
        />
        <div className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4">
          <span className="text-xs text-muted-foreground">
            Posted anonymously · {remaining} left
          </span>
          <Button
            type="submit"
            disabled={submitting || text.trim().length === 0}
            className="rounded-full px-6 text-sm font-semibold"
          >
            Confess
          </Button>
        </div>
      </form>

      {/* Feed */}
      <ul className="mt-10 flex flex-col gap-4">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-border bg-background p-6"
          >
            <p className="font-serif text-lg leading-8 text-foreground">
              <span className="mr-1 font-serif text-2xl leading-none text-primary">
                &ldquo;
              </span>
              {item.text}
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="grid size-6 place-items-center rounded-full bg-muted text-[0.65rem] font-semibold">
                ?
              </span>
              <span className="font-medium text-foreground">{item.author}</span>
              <span aria-hidden>·</span>
              <span>{item.time}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
