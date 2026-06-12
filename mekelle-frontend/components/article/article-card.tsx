import Link from "next/link";
import type { Article } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
    >
      {article.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.coverImage} alt="" className="aspect-[16/9] w-full object-cover" />
      ) : (
        <div className="aspect-[16/9] w-full bg-gradient-to-br from-muted to-muted/40" />
      )}

      <div className="flex flex-1 flex-col gap-3 p-5">
        {article.category && (
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            {article.category.name}
          </span>
        )}
        <h3 className="text-lg font-semibold leading-snug tracking-tight group-hover:underline">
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
