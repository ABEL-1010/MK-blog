"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { ArticleCard } from "@/components/article/article-card";
import { Button } from "@/components/ui/button";
import { useReadingList, useRemoveFromReadingList } from "@/hooks/use-reading-list";
import { useSession } from "@/lib/auth-client";
import type { Article } from "@/lib/api/types";

export default function ReadingListPage() {
  const { data: session, isPending } = useSession();
  const isAuthed = Boolean(session?.user);
  const { data: articles = [], isLoading } = useReadingList(isAuthed);
  const remove = useRemoveFromReadingList();

  async function unsave(article: Article) {
    try {
      await remove.mutateAsync(article.id);
      toast.success("Removed from reading list");
    } catch {
      toast.error("Couldn't remove.");
    }
  }

  if (isPending) {
    return <div className="mx-auto max-w-5xl px-4 py-20" />;
  }

  if (!isAuthed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to view your reading list</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/auth/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to dashboard
      </Link>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Reading list</h1>
      <p className="mt-2 text-muted-foreground">Articles you saved to read later.</p>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            Nothing saved yet. Tap “Save” on any article to add it here.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <div key={article.id} className="relative">
                <ArticleCard article={article} />
                <button
                  type="button"
                  aria-label="Remove from reading list"
                  onClick={() => unsave(article)}
                  className="absolute right-2 top-2 z-10 grid size-8 place-items-center rounded-full bg-background/90 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:text-destructive"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
