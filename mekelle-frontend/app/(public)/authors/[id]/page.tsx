"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArticleCard } from "@/components/article/article-card";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { useAuthor } from "@/hooks/use-authors";

export default function AuthorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: author, isLoading, isError } = useAuthor(id);

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (isError || !author) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-2xl font-semibold">Author not found</h1>
        <Link href="/authors" className="mt-4 inline-block text-sm text-primary hover:underline">
          ← Back to authors
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <header className="flex flex-col items-start gap-5 border-b border-border pb-8 sm:flex-row sm:items-center">
        <AuthorAvatar name={author.name} image={author.image} className="size-20 text-2xl" />
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{author.name}</h1>
          {author.headline && <p className="mt-1 text-muted-foreground">{author.headline}</p>}
          {author.bio && <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{author.bio}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {author.location && <span>{author.location}</span>}
            {author.website && (
              <a href={author.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                Website
              </a>
            )}
            <span>{author.articleCount} {author.articleCount === 1 ? "article" : "articles"}</span>
          </div>
        </div>
      </header>

      <h2 className="mt-10 mb-6 text-xl font-semibold tracking-tight">Articles</h2>
      {author.articles.length === 0 ? (
        <p className="text-muted-foreground">No published articles yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {author.articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
