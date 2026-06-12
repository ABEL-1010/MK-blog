"use client";

import { ArticleCard } from "@/components/article/article-card";
import { useArticles } from "@/hooks/use-articles";

export default function ArticlesPage() {
  const { data, isLoading, isError } = useArticles();
  const articles = (data ?? []).filter((article) => article.status === "PUBLISHED");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Articles</h1>
        <p className="mt-2 text-muted-foreground">
          Stories, essays and ideas from our writers.
        </p>
      </header>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">
          Couldn&apos;t load articles. Is the API running?
        </p>
      ) : articles.length === 0 ? (
        <p className="text-muted-foreground">No published articles yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
