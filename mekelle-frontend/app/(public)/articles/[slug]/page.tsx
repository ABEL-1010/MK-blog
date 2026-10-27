"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { BookmarkSimpleIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { CommentSection } from "@/components/article/comment-section";
import { RelatedArticles } from "@/components/article/related-articles";
import { articleKeys, useArticle } from "@/hooks/use-articles";
import { useSaveToReadingList } from "@/hooks/use-reading-list";
import { recordArticleView } from "@/lib/api/articles";
import { useSession } from "@/lib/auth-client";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: article, isLoading, isError } = useArticle(slug);
  const { data: session } = useSession();
  const saveToReadingList = useSaveToReadingList();
  const queryClient = useQueryClient();

  // Record one view per loaded article (guard against React's double-invoke).
  const viewedRef = useRef<string | null>(null);
  useEffect(() => {
    if (
      article?.status === "PUBLISHED" &&
      viewedRef.current !== article.id
    ) {
      viewedRef.current = article.id;
      void recordArticleView(article.id)
        .then(() => queryClient.invalidateQueries({ queryKey: articleKeys.all }))
        .catch((error: unknown) => {
          console.warn("Failed to record article view.", error);
        });
    }
  }, [article, queryClient]);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-semibold">Article not found</h1>
        <Link href="/articles" className="mt-4 inline-block text-sm text-primary hover:underline">
          ← Back to articles
        </Link>
      </div>
    );
  }

  async function saveForLater() {
    if (!article) return;
    try {
      await saveToReadingList.mutateAsync(article.id);
      toast.success("Saved to your reading list");
    } catch {
      toast.error("Couldn't save. Please try again.");
    }
  }

  return (
    <>
    <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      {article.category && (
        <span className="text-sm font-semibold uppercase tracking-wide text-primary">
          {article.category.name}
        </span>
      )}
      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
        {article.title}
      </h1>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <Link
          href={`/authors/${article.author.id}`}
          className="flex items-center gap-3 text-sm hover:underline"
        >
          <span className="grid size-9 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">
            {article.author.name.charAt(0)}
          </span>
          <span>
            <span className="block font-medium text-foreground">{article.author.name}</span>
            <span className="block text-xs text-muted-foreground">
              {formatDate(article.publishedAt ?? article.createdAt)}
              {article.readMinutes ? ` · ${article.readMinutes} min read` : ""}
            </span>
          </span>
        </Link>

        {session?.user && (
          <Button variant="outline" size="sm" className="rounded-full" onClick={saveForLater}>
            <BookmarkSimpleIcon className="size-4" />
            Save
          </Button>
        )}
      </div>

      {article.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.coverImage}
          alt=""
          className="mt-8 aspect-[16/9] w-full rounded-xl object-cover"
        />
      )}

      <div
        className="prose prose-zinc dark:prose-invert mt-8 max-w-none"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />

      {article.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2 border-t border-border pt-6">
          {article.tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              #{tag.name}
            </span>
          ))}
        </div>
      )}

      <CommentSection articleId={article.id} articleAuthorId={article.author.id} />
    </article>

    <RelatedArticles
      currentId={article.id}
      categoryId={article.categoryId}
      categoryName={article.category?.name ?? null}
    />
    </>
  );
}
