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

// Reading column: about 65–70 characters per line at the body size, which is
// the comfortable range for long-form reading.
const COLUMN = "mx-auto w-full max-w-[42rem] px-5 sm:px-6";

// Article body. Serif text at a generous size and line height, with spacing
// that grows around headings, quotes and images so sections can breathe.
const PROSE = [
  "prose max-w-none dark:prose-invert",
  "font-serif text-[1.125rem] leading-[1.75] text-foreground/90 sm:text-[1.1875rem] sm:leading-[1.8]",
  // Paragraphs and lists
  "prose-p:my-6 prose-li:my-1.5 prose-ul:my-6 prose-ol:my-6",
  "prose-li:marker:text-muted-foreground",
  // Headings: serif, tighter leading, more space above than below
  "prose-headings:font-serif prose-headings:font-medium prose-headings:tracking-[-0.01em] prose-headings:text-foreground",
  "prose-h2:mt-14 prose-h2:mb-4 prose-h2:text-[1.75rem] prose-h2:leading-[1.25]",
  "prose-h3:mt-10 prose-h3:mb-3 prose-h3:text-[1.375rem] prose-h3:leading-[1.3]",
  // Inline elements
  "prose-strong:font-semibold prose-strong:text-foreground",
  "prose-a:text-foreground prose-a:underline prose-a:decoration-primary/60 prose-a:decoration-1 prose-a:underline-offset-4 hover:prose-a:decoration-primary",
  "prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.85em] prose-code:font-normal prose-code:text-foreground prose-code:before:content-none prose-code:after:content-none",
  // Blocks
  "prose-blockquote:my-10 prose-blockquote:border-l-2 prose-blockquote:border-primary prose-blockquote:pl-6 prose-blockquote:font-normal prose-blockquote:italic prose-blockquote:text-foreground/80",
  "prose-pre:my-8 prose-pre:rounded-xl prose-pre:bg-muted prose-pre:text-[0.875rem] prose-pre:text-foreground",
  "prose-img:my-10 prose-img:rounded-xl prose-figcaption:text-center prose-figcaption:text-sm",
  "prose-hr:my-14 prose-hr:border-border",
].join(" ");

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
      <div className={`${COLUMN} pt-16 sm:pt-24`}>
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-12 w-11/12 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-12 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-12 h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className={`${COLUMN} py-24 text-center`}>
        <h1 className="font-serif text-3xl font-medium">Article not found</h1>
        <Link href="/articles" className="mt-5 inline-block text-sm text-primary hover:underline">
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

  const published = formatDate(article.publishedAt ?? article.createdAt);

  return (
    <>
      <article className="pb-12">
        {/* Header: title, standfirst and byline share the reading column. */}
        <header className={`${COLUMN} pt-16 sm:pt-24`}>
          {article.category && (
            <p className="font-mono text-xs font-medium uppercase tracking-[0.24em] text-primary">
              {article.category.name}
            </p>
          )}
          <h1 className="mt-5 text-balance font-serif text-[clamp(2.25rem,6vw,3.25rem)] font-medium leading-[1.1] tracking-[-0.015em] text-foreground">
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="mt-6 text-pretty font-serif text-xl leading-[1.6] text-muted-foreground sm:text-[1.375rem]">
              {article.excerpt}
            </p>
          )}

          <div className="mt-10 flex items-center justify-between gap-4 border-y border-border py-4">
            <Link
              href={`/authors/${article.author.id}`}
              className="group flex min-w-0 items-center gap-3"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-sm font-semibold text-background">
                {article.author.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground group-hover:underline">
                  {article.author.name}
                </span>
                <span className="block text-xs text-muted-foreground">
                  <time dateTime={article.publishedAt ?? article.createdAt}>{published}</time>
                  {article.readMinutes ? ` · ${article.readMinutes} min read` : ""}
                </span>
              </span>
            </Link>

            {session?.user && (
              <Button variant="outline" size="sm" className="shrink-0 rounded-full" onClick={saveForLater}>
                <BookmarkSimpleIcon className="size-4" />
                Save
              </Button>
            )}
          </div>
        </header>

        {/* The cover breaks out of the text column for visual rhythm. */}
        {article.coverImage && (
          <figure className="mx-auto mt-12 w-full max-w-5xl sm:mt-16 sm:px-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt=""
              className="aspect-[16/9] w-full object-cover sm:rounded-2xl"
            />
          </figure>
        )}

        <div className={COLUMN}>
          <div
            className={`${PROSE} mt-12 sm:mt-16`}
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {article.tags.length > 0 && (
            <ul className="mt-14 flex flex-wrap gap-2" aria-label="Tags">
              {article.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  #{tag.name}
                </li>
              ))}
            </ul>
          )}

          {/* The comment section draws its own top border and spacing. */}
          <div className="mt-4 sm:mt-8">
            <CommentSection articleId={article.id} articleAuthorId={article.author.id} />
          </div>
        </div>
      </article>

      <RelatedArticles
        currentId={article.id}
        categoryId={article.categoryId}
        categoryName={article.category?.name ?? null}
      />
    </>
  );
}
