"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StarIcon } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import type { Article } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 6000;

/**
 * Auto-rotating featured carousel — shows one large article at a time, sliding
 * left every 6 seconds, with prev/next arrows and dot pagination. Pauses on
 * hover, and auto-play is disabled for reduced-motion users.
 */
export function FeaturedCarousel({
  articles,
  isLoading,
}: {
  articles: Article[];
  isLoading: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  const count = articles.length;

  // Keep the index in range if the article list shrinks.
  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  // Auto-advance. Restarts whenever `index` changes (manual nav resets timer).
  useEffect(() => {
    if (reduceMotion || paused || count <= 1) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => clearTimeout(id);
  }, [index, paused, count, reduceMotion]);

  if (isLoading) {
    return (
      <div className="aspect-[16/10] w-full animate-pulse rounded-2xl bg-muted md:aspect-[2/1]" />
    );
  }

  if (count === 0) {
    return (
      <div className="flex aspect-[2/1] items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground">
        No articles yet.
      </div>
    );
  }

  const go = (next: number) => setIndex((next + count) % count);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured articles"
    >
      {/* Sliding track */}
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {articles.map((article) => (
            <div key={article.id} className="min-w-full">
              <FeaturedSlide article={article} />
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <>
          {/* Arrows */}
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous article"
            className="absolute left-3 top-1/2 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next article"
            className="absolute right-3 top-1/2 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/70 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background"
          >
            <ChevronRight className="size-5" />
          </button>

          {/* Dot pagination */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
            {articles.map((article, i) => (
              <button
                key={article.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to article ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FeaturedSlide({ article }: { article: Article }) {
  return (
    <Link href={`/articles/${article.slug}`} className="group relative block">
      <div className="relative aspect-[16/10] w-full md:aspect-[2/1]">
        {article.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

        <div className="absolute inset-x-0 bottom-0 p-6 pb-12 sm:p-8 sm:pb-14">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
              <StarIcon weight="fill" className="size-3" />
              Featured
            </span>
            {article.category && (
              <span className="text-xs font-medium text-white/80">
                {article.category.name}
              </span>
            )}
          </div>

          <h3 className="mt-3 max-w-2xl text-2xl font-semibold leading-tight text-white sm:text-3xl">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-6 text-white/80">
              {article.excerpt}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/80">
            <AuthorAvatar
              name={article.author.name}
              image={article.author.image}
              className="size-7 text-[11px] ring-1 ring-white/30"
            />
            <span className="font-medium text-white">{article.author.name}</span>
            <span>·</span>
            <span>{formatDate(article.publishedAt ?? article.createdAt)}</span>
            {article.readMinutes ? (
              <>
                <span>·</span>
                <span>{article.readMinutes} min read</span>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
