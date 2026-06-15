"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import { ArticleCard } from "@/components/article/article-card";
import { useArticles } from "@/hooks/use-articles";
import type { Article } from "@/lib/api/types";

function publishedTime(article: Article) {
  return new Date(article.publishedAt ?? article.createdAt).getTime();
}

export function HomeSections() {
  const { data, isLoading, isError } = useArticles();
  const published = (data ?? []).filter((article) => article.status === "PUBLISHED");

  const featured = published.filter((article) => article.featured).slice(0, 4);
  const mostViewed = [...published].sort((a, b) => b.viewCount - a.viewCount).slice(0, 6);
  const latest = [...published].sort((a, b) => publishedTime(b) - publishedTime(a)).slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
      {/* Featured (3/4) + Most viewed (1/4) */}
      <div className="grid gap-8 lg:grid-cols-4">
        <section className="lg:col-span-3">
          <SectionHeader title="Featured" />
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <p className="text-sm text-muted-foreground">No featured articles yet.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {featured.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </section>

        <aside className="lg:col-span-1">
          <SectionHeader title="Most viewed" />
          <div className="rounded-xl border border-border p-5">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-8 animate-pulse rounded bg-muted" />
                ))}
              </div>
            ) : mostViewed.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing here yet.</p>
            ) : (
              <ol className="flex flex-col divide-y divide-border">
                {mostViewed.map((article, index) => (
                  <li key={article.id} className="py-3 first:pt-0 last:pb-0">
                    <Link href={`/articles/${article.slug}`} className="group flex gap-3">
                      <span className="text-base font-semibold tabular-nums text-muted-foreground">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-sm font-medium leading-snug group-hover:underline">
                          {article.title}
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <Eye className="size-3.5" />
                          {article.viewCount.toLocaleString()} views
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>

      {/* Latest (full width) */}
      <section className="mt-16">
        <SectionHeader title="Latest articles" href="/articles" linkLabel="View all" />
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : isError ? (
          <p className="text-sm text-destructive">Couldn&apos;t load articles. Is the API running?</p>
        ) : latest.length === 0 ? (
          <p className="text-muted-foreground">No published articles yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SectionHeader({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {href && (
        <Link href={href} className="text-sm font-medium text-primary hover:underline">
          {linkLabel ?? "View all"} →
        </Link>
      )}
    </div>
  );
}
