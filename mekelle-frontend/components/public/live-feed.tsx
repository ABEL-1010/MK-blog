"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { useArticles } from "@/hooks/use-articles";
import type { Article } from "@/lib/api/types";
import { config } from "@/lib/config";

interface FeedItem {
  id: string;
  slug: string;
  title: string;
  author: { name: string; image: string | null };
  category: { name: string } | null;
}

const SHOW_MS = 6000; // each notification is visible for 6 seconds
const SEED_COUNT = 3; // latest articles to show on page load

function toFeedItem(article: Article): FeedItem {
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    author: { name: article.author.name, image: article.author.image },
    category: article.category ? { name: article.category.name } : null,
  };
}

export function LiveFeed() {
  const { data } = useArticles();
  const [queue, setQueue] = useState<FeedItem[]>([]);
  const [current, setCurrent] = useState<FeedItem | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const seededRef = useRef(false);

  // Seed the queue once with the latest few published articles on load.
  useEffect(() => {
    if (seededRef.current || !data) return;
    const recent = [...data]
      .filter((a) => a.status === "PUBLISHED")
      .sort(
        (a, b) =>
          new Date(b.publishedAt ?? b.createdAt).getTime() -
          new Date(a.publishedAt ?? a.createdAt).getTime(),
      )
      .slice(0, SEED_COUNT)
      .map(toFeedItem);
    if (recent.length) {
      seededRef.current = true;
      setQueue((q) => [...recent, ...q]);
    }
  }, [data]);

  // Subscribe to the backend SSE stream of newly published articles.
  useEffect(() => {
    if (dismissed) return;

    const url = `${config.api.baseUrl}/v1/feed/stream`;
    const source = new EventSource(url, { withCredentials: true });

    source.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as { type?: string; article?: FeedItem };
        if (payload?.type === "article.published" && payload.article) {
          setQueue((q) => [...q, payload.article as FeedItem]);
        }
      } catch {
        // ignore malformed events
      }
    };

    // EventSource auto-reconnects on error; nothing to do here.
    return () => source.close();
  }, [dismissed]);

  // Promote the next queued item when nothing is showing.
  useEffect(() => {
    if (dismissed || current || queue.length === 0) return;
    setCurrent(queue[0]);
    setQueue((q) => q.slice(1));
  }, [current, queue, dismissed]);

  // Auto-hide the current item after SHOW_MS. Depends ONLY on `current`, so
  // queue changes (new SSE events) can't cancel this timer.
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setCurrent(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [current]);

  if (dismissed) return null;

  return (
    <div className="pointer-events-none fixed left-6/7 top-20 z-50 w-[min(92vw,22rem)] -translate-x-1/2">
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-auto relative rounded-xl border border-border bg-popover/95 p-3 pr-9 shadow-lg backdrop-blur"
          >
            <Link
              href={`/articles/${current.slug}`}
              onClick={() => setCurrent(null)}
              className="flex items-center gap-3"
            >
              <AuthorAvatar
                name={current.author.name}
                image={current.author.image}
                className="size-9 shrink-0 text-sm"
              />
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                  <span className="font-medium text-foreground">{current.author.name}</span>
                  <span>
                    just published{current.category ? ` in ${current.category.name}` : ""}
                  </span>
                </p>
                <p className="mt-0.5 line-clamp-1 text-sm font-semibold leading-snug">
                  {current.title}
                </p>
              </div>
            </Link>

            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setDismissed(true)}
              className="absolute right-2 top-2 grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
