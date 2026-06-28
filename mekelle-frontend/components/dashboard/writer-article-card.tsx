import Link from "next/link";
import { Eye, Pencil, Sparkles } from "lucide-react";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Article, ContentStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

const statusVariant: Record<ContentStatus, "default" | "secondary" | "outline"> = {
  PUBLISHED: "default",
  DRAFT: "secondary",
  ARCHIVED: "outline",
};

/** Large hero card — the writer's featured or most-viewed article. */
export function WriterFeaturedCard({
  article,
  label,
}: {
  article: Article;
  label: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border">
      <Link href={`/articles/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] w-full md:aspect-[2.6/1]">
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary-foreground">
                <Sparkles className="size-3" />
                {label}
              </span>
              <Badge variant={statusVariant[article.status]}>{article.status.toLowerCase()}</Badge>
            </div>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold leading-tight text-white sm:text-3xl">
              {article.title}
            </h2>
            {article.excerpt && (
              <p className="mt-2 line-clamp-2 max-w-xl text-sm text-white/80">{article.excerpt}</p>
            )}
            <div className="mt-3 flex items-center gap-3 text-xs text-white/80">
              <span className="flex items-center gap-1">
                <Eye className="size-3.5" />
                {article.viewCount.toLocaleString()} views
              </span>
              <span>·</span>
              <span>Updated {formatDate(article.updatedAt)}</span>
            </div>
          </div>
        </div>
      </Link>

      <div className="absolute right-4 top-4">
        <Button asChild size="sm" className="rounded-full">
          <Link href={`/write?edit=${article.slug}`}>
            <Pencil className="size-3.5" />
            Edit
          </Link>
        </Button>
      </div>
    </div>
  );
}

/** Compact article card with edit/delete for the writer's list. */
export function WriterArticleCard({
  article,
  onDelete,
}: {
  article: Article;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:shadow-sm">
      <Link href={`/articles/${article.slug}`} className="relative block aspect-video overflow-hidden">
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
        <span className="absolute left-2 top-2">
          <Badge variant={statusVariant[article.status]}>{article.status.toLowerCase()}</Badge>
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          href={`/articles/${article.slug}`}
          className="line-clamp-2 font-semibold leading-snug hover:underline"
        >
          {article.title}
        </Link>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Eye className="size-3.5" />
          {article.viewCount.toLocaleString()}
          <span>·</span>
          <span>{formatDate(article.updatedAt)}</span>
        </div>
        <div className="mt-auto flex items-center gap-1 pt-2">
          <Button asChild variant="outline" size="sm" className="rounded-full">
            <Link href={`/write?edit=${article.slug}`}>
              <Pencil className="size-3.5" />
              Edit
            </Link>
          </Button>
          <ConfirmDelete
            description={`Delete “${article.title}”? This can't be undone.`}
            onConfirm={() => onDelete(article.id)}
          />
        </div>
      </div>
    </div>
  );
}
