"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMyMessages, useSendMessage } from "@/hooks/use-messages";
import { useSession } from "@/lib/auth-client";
import type { Message } from "@/lib/api/messages";
import { cn } from "@/lib/utils";

export default function WriterMessagesPage() {
  const { data: session, isPending } = useSession();
  const isAuthed = Boolean(session?.user);
  const { data: messages = [], isLoading } = useMyMessages(isAuthed);
  const send = useSendMessage();
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function onSend() {
    const body = draft.trim();
    if (!body) return;
    setDraft("");
    try {
      await send.mutateAsync(body);
    } catch {
      toast.error("Couldn't send. Please try again.");
      setDraft(body);
    }
  }

  if (isPending) return <div className="mx-auto max-w-2xl px-4 py-20" />;

  if (!isAuthed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to message the team</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/auth/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100svh-12rem)] w-full max-w-2xl flex-col px-4 py-8 sm:px-6">
      <Link
        href="/dashboard"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to dashboard
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Messages</h1>
      <p className="text-sm text-muted-foreground">Reach the MK-blog admins. They&apos;ll reply here.</p>

      <div className="mt-4 flex flex-1 flex-col gap-3 overflow-y-auto rounded-xl border border-border p-4">
        {isLoading ? (
          <p className="m-auto text-sm text-muted-foreground">Loading…</p>
        ) : messages.length === 0 ? (
          <p className="m-auto max-w-xs text-center text-sm text-muted-foreground">
            No messages yet. Say hello or ask the admins anything.
          </p>
        ) : (
          messages.map((m) => <Bubble key={m.id} message={m} mine={!m.fromAdmin} />)
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="mt-3 flex items-center gap-2"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          className="h-11 flex-1 rounded-full border border-border bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
        <Button type="submit" size="icon" className="size-11 rounded-full" disabled={send.isPending}>
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}

function Bubble({ message, mine }: { message: Message; mine: boolean }) {
  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
          mine
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground",
        )}
      >
        {!mine && <p className="mb-0.5 text-xs font-semibold opacity-70">{message.sender.name}</p>}
        <p className="whitespace-pre-wrap break-words">{message.body}</p>
      </div>
      <span className="mt-1 px-1 text-[10px] text-muted-foreground">
        {new Date(message.createdAt).toLocaleString()}
      </span>
    </div>
  );
}
