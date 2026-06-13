"use client";

import { ArticleCard } from "@/components/article/article-card";
import { useArticles } from "@/hooks/use-articles";

export default function EditorialPage() {
  const { data, isLoading, isError } = useArticles();
  const articles = (data ?? []).filter(
    (article) => article.status === "PUBLISHED" && article.editorial,
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Editorial Weekly
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          This week&apos;s editorial
        </h1>
        <p className="mt-2 text-muted-foreground">
          Curated writing from the MK-blog editorial desk.
        </p>
      </header>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">Couldn&apos;t load the editorial. Is the API running?</p>
      ) : articles.length === 0 ? (
        <p className="text-muted-foreground">No editorial articles yet.</p>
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
