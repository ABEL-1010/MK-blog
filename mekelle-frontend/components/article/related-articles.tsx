"use client";

import Link from "next/link";
import { ArticleCard } from "@/components/article/article-card";
import { useArticles } from "@/hooks/use-articles";
import type { Article } from "@/lib/api/types";

function publishedTime(article: Article) {
  return new Date(article.publishedAt ?? article.createdAt).getTime();
}

/**
 * "More in {category}" — up to 4 recent published articles from the same
 * category as the current one (excluding it). Renders nothing when the article
 * has no category or there are no other articles in it.
 */
export function RelatedArticles({
  currentId,
  categoryId,
  categoryName,
}: {
  currentId: string;
  categoryId: string | null;
  categoryName: string | null;
}) {
  const { data } = useArticles();

  if (!categoryId) return null;

  const related = (data ?? [])
    .filter(
      (article) =>
        article.status === "PUBLISHED" &&
        article.id !== currentId &&
        article.categoryId === categoryId,
    )
    .sort((a, b) => publishedTime(b) - publishedTime(a))
    .slice(0, 4);

  if (related.length === 0) return null;

  return (
    <section className="border-t border-border/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            More in {categoryName ?? "this category"}
          </h2>
          {categoryName && (
            <Link
              href={`/articles?category=${categoryId}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              View all →
            </Link>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </section>
  );
}
