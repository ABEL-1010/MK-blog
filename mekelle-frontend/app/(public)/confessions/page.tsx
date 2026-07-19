"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Comment = {
  id: string;
  text: string;
  author: string;
  time: string;
};

type Confession = {
  id: string;
  text: string;
  author: string;
  time: string;
  comments: Comment[];
};

const MAX = 500;

// Seed content until the backend exists. New submissions are prepended locally.
const SEED: Confession[] = [
  {
    id: "seed-1",
    text: "I pretend to have read half the books on my shelf. Every time someone mentions one, I nod like an old friend.",
    author: "Anonymous",
    time: "2h ago",
    comments: [
      {
        id: "seed-1-c1",
        text: "The shelf is a wishlist, not a résumé. You're fine.",
        author: "Anonymous",
        time: "1h ago",
      },
    ],
  },
  {
    id: "seed-2",
    text: "I moved back to Mekelle expecting to feel like a stranger. Instead the city remembered me before I remembered it.",
    author: "Anonymous",
    time: "6h ago",
    comments: [],
  },
  {
    id: "seed-3",
    text: "I write long messages, then delete them and send 'ok'. The unsent drafts are the truest things I've ever written.",
    author: "Anonymous",
    time: "1d ago",
    comments: [],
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
      {
        id: crypto.randomUUID(),
        text: value,
        author: "Anonymous",
        time: "Just now",
        comments: [],
      },
      ...prev,
    ]);
    setText("");
    setSubmitting(false);
    toast.success("Your confession has been shared, anonymously.");
  }

  // TODO: POST the comment to the backend once it exists.
  function addComment(confessionId: string, body: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === confessionId
          ? {
              ...item,
              comments: [
                ...item.comments,
                {
                  id: crypto.randomUUID(),
                  text: body,
                  author: "Anonymous",
                  time: "Just now",
                },
              ],
            }
          : item,
      ),
    );
    toast.success("Comment added.");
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
          Speak freely. Stay unknown.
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
          <li key={item.id}>
            <ConfessionCard item={item} onAddComment={addComment} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ConfessionCard({
  item,
  onAddComment,
}: {
  item: Confession;
  onAddComment: (confessionId: string, body: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const count = item.comments.length;

  function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) {
      toast.error("Write a comment first.");
      return;
    }
    onAddComment(item.id, value);
    setDraft("");
  }

  return (
    <article className="rounded-2xl border border-border bg-background p-6">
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

      {/* Footer action */}
      <div className="mt-5 border-t border-border pt-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <MessageCircle className="size-4" />
          {open
            ? "Hide comments"
            : count > 0
              ? `Comments (${count})`
              : "Add comment"}
        </button>
      </div>

      {/* Comment section */}
      {open && (
        <div className="mt-4 flex flex-col gap-4">
          {count > 0 && (
            <ul className="flex flex-col gap-3">
              {item.comments.map((comment) => (
                <li key={comment.id} className="flex gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[0.65rem] font-semibold">
                    ?
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-6 text-foreground">
                      {comment.text}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {comment.author} · {comment.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submitComment} className="flex items-center gap-2">
            <label htmlFor={`comment-${item.id}`} className="sr-only">
              Add a comment
            </label>
            <Input
              id={`comment-${item.id}`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Write a comment…"
              className="h-10 flex-1 rounded-full px-4 text-sm"
            />
            <Button
              type="submit"
              disabled={draft.trim().length === 0}
              className="h-10 shrink-0 rounded-full px-5 text-sm font-semibold"
            >
              Post
            </Button>
          </form>
        </div>
      )}
    </article>
  );
}
