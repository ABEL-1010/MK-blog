"use client";

import Link from "next/link";
import { ArticleCard } from "@/components/article/article-card";
import { useArticles } from "@/hooks/use-articles";
import type { Article } from "@/lib/api/types";

function publishedTime(article: Article) {
  return new Date(article.publishedAt ?? article.createdAt).getTime();
}

export function HomeSections() {
  const { data, isLoading, isError } = useArticles();
  const published = (data ?? []).filter((article) => article.status === "PUBLISHED");

  const featured = published.filter((article) => article.featured).slice(0, 3);
  const latest = [...published].sort((a, b) => publishedTime(b) - publishedTime(a)).slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
      {featured.length > 0 && (
        <section className="mb-16">
          <SectionHeader title="Featured" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      )}

      <section>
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
