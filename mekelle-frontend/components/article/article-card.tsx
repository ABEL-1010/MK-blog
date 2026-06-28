import Link from "next/link";
import type { Article } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

/**
 * Public article card — same visual style as the dashboard's writer card
 * (rounded, hover-lift, aspect-video cover with a zoom), showing the category,
 * title, excerpt, author and date.
 */
export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl bg-card transition-all hover:-translate-y-0.5 hover:shadow-sm"
    >
      <div className="relative aspect-video w-full overflow-hidden">
        {article.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImage}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-br from-muted to-muted/40" />
        )}
        {article.category && (
          <span className="absolute left-2 top-2 rounded-full bg-background/85 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-foreground backdrop-blur">
            {article.category.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-semibold leading-snug group-hover:underline">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{article.author.name}</span>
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
    </Link>
  );
}
