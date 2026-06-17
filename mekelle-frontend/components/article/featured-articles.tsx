import Link from "next/link";
import { StarIcon } from "@phosphor-icons/react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import type { Article } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export function FeaturedArticles({
  articles,
  isLoading,
}: {
  articles: Article[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="aspect-[16/10] w-full animate-pulse rounded-2xl bg-muted md:aspect-[2/1]" />
        <div className="grid gap-6 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="flex aspect-[2/1] items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground">
        No featured articles yet.
      </div>
    );
  }

  const [lead, ...rest] = articles;
  const secondary = rest.slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <FeaturedLead article={lead} />
      {secondary.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {secondary.map((article) => (
            <FeaturedSecondary key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}

function FeaturedLead({ article }: { article: Article }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group relative block overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-[16/10] w-full md:aspect-[2/1]">
        {article.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-700 to-zinc-950" />
        )}
        {/* Readability overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
              <StarIcon weight="fill" className="size-3" />
              Featured
            </span>
            {article.category && (
              <span className="text-xs font-medium text-white/80">{article.category.name}</span>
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

function FeaturedSecondary({ article }: { article: Article }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/30"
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
          <div className="h-full w-full bg-gradient-to-br from-muted to-muted/40" />
        )}
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground backdrop-blur">
          <StarIcon weight="fill" className="size-2.5 text-primary" />
          Featured
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {article.category && (
          <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
            {article.category.name}
          </span>
        )}
        <h4 className="line-clamp-2 font-semibold leading-snug group-hover:underline">
          {article.title}
        </h4>
        <div className="mt-auto flex items-center gap-2 pt-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{article.author.name}</span>
          <span>·</span>
          <span>{formatDate(article.publishedAt ?? article.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}
