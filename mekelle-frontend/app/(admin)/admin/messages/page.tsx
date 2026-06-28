"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useReplyToThread, useThread, useThreads } from "@/hooks/use-messages";
import type { Message } from "@/lib/api/messages";
import { cn } from "@/lib/utils";

export default function AdminMessagesPage() {
  const { data: threads = [], isLoading } = useThreads();
  const [selected, setSelected] = useState<string | null>(null);

  // Default to the first thread once loaded.
  useEffect(() => {
    if (!selected && threads.length > 0) setSelected(threads[0].user.id);
  }, [threads, selected]);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
      <p className="mt-1 text-sm text-muted-foreground">Conversations from writers.</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* Threads */}
        <div className="rounded-xl border border-border">
          {isLoading ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Loading…</p>
          ) : threads.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {threads.map((t) => (
                <li key={t.user.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(t.user.id)}
                    className={cn(
                      "flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-muted/50",
                      selected === t.user.id && "bg-muted",
                    )}
                  >
                    <AuthorAvatar name={t.user.name} image={t.user.image} className="size-9 text-sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium">{t.user.name}</span>
                        {t.unread > 0 && (
                          <Badge className="h-5 min-w-5 justify-center px-1.5">{t.unread}</Badge>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {t.lastMessage
                          ? `${t.lastMessage.fromAdmin ? "You: " : ""}${t.lastMessage.body}`
                          : "No messages yet"}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Conversation */}
        <div className="min-h-[60vh] rounded-xl border border-border">
          {selected ? (
            <Conversation userId={selected} />
          ) : (
            <p className="grid h-full place-items-center p-6 text-sm text-muted-foreground">
              Select a conversation.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Conversation({ userId }: { userId: string }) {
  const { data: messages = [], isLoading } = useThread(userId);
  const reply = useReplyToThread(userId);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, userId]);

  async function onSend() {
    const body = draft.trim();
    if (!body) return;
    setDraft("");
    try {
      await reply.mutateAsync(body);
    } catch {
      toast.error("Couldn't send the reply.");
      setDraft(body);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {isLoading ? (
          <p className="m-auto text-sm text-muted-foreground">Loading…</p>
        ) : (
          messages.map((m) => <Bubble key={m.id} message={m} mine={m.fromAdmin} />)
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a reply…"
          className="h-10 flex-1 rounded-full border border-border bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
        <Button type="submit" size="icon" className="size-10 rounded-full" disabled={reply.isPending}>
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
        <p className="whitespace-pre-wrap break-words">{message.body}</p>
      </div>
      <span className="mt-1 px-1 text-[10px] text-muted-foreground">
        {new Date(message.createdAt).toLocaleString()}
      </span>
    </div>
  );
}
