"use client";

import Link from "next/link";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { useAuthors } from "@/hooks/use-authors";

export default function AuthorsPage() {
  const { data, isLoading, isError } = useAuthors();
  const authors = data ?? [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Authors</h1>
        <p className="mt-2 text-muted-foreground">Meet the writers behind MK-blog.</p>
      </header>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">Couldn&apos;t load authors. Is the API running?</p>
      ) : authors.length === 0 ? (
        <p className="text-muted-foreground">No authors yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <Link
              key={author.id}
              href={`/authors/${author.id}`}
              className="flex items-center gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
            >
              <AuthorAvatar name={author.name} image={author.image} className="size-14 text-lg" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{author.name}</p>
                {author.headline && (
                  <p className="truncate text-sm text-muted-foreground">{author.headline}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {author.articleCount} {author.articleCount === 1 ? "article" : "articles"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
