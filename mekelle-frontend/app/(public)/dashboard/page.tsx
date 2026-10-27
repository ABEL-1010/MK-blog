"use client";

import Link from "next/link";
import { BookmarkSimpleIcon, ChatCircleIcon } from "@phosphor-icons/react";
import { BarChart3, Plus } from "lucide-react";
import { toast } from "sonner";
import {
  WriterArticleCard,
  WriterFeaturedCard,
} from "@/components/dashboard/writer-article-card";
import { Button } from "@/components/ui/button";
import { useDeleteArticle, useMyArticles } from "@/hooks/use-articles";
import { useSession } from "@/lib/auth-client";

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const isAuthed = Boolean(session?.user);
  const { data: articles = [], isLoading } = useMyArticles(isAuthed);
  const deleteArticle = useDeleteArticle();

  async function remove(id: string) {
    try {
      await deleteArticle.mutateAsync(id);
      toast.success("Article deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  if (isPending) {
    return <div className="mx-auto max-w-5xl px-4 py-20" />;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to view your dashboard</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/auth/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  // Hero = a featured article if any, otherwise the most-viewed published one.
  const published = articles.filter((a) => a.status === "PUBLISHED");
  const hero =
    published.find((a) => a.featured) ??
    [...published].sort((a, b) => b.viewCount - a.viewCount)[0] ??
    articles[0];
  const heroLabel = hero?.featured ? "Featured" : "Most viewed";
  const rest = articles.filter((a) => a.id !== hero?.id);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Hi, {session.user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-muted-foreground">Your work at a glance.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/dashboard/analytics">
              <BarChart3 className="size-4" />
              Analytics
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/dashboard/messages">
              <ChatCircleIcon className="size-4" />
              Messages
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/dashboard/reading-list">
              <BookmarkSimpleIcon className="size-4" />
              Reading list
            </Link>
          </Button>
          <Button asChild className="rounded-full">
            <Link href="/write">
              <Plus className="size-4" />
              New article
            </Link>
          </Button>
        </div>
      </header>

      {isLoading ? (
        <div className="space-y-8">
          <div className="aspect-[2.6/1] w-full animate-pulse rounded-2xl bg-muted" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground">You haven&apos;t written anything yet.</p>
          <Button asChild className="mt-4 rounded-full">
            <Link href="/write">Write your first article</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-10">
          {hero && <WriterFeaturedCard article={hero} label={heroLabel} />}

          {rest.length > 0 && (
            <section>
              <h2 className="mb-5 text-xl font-semibold tracking-tight">Your articles</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((article) => (
                  <WriterArticleCard key={article.id} article={article} onDelete={remove} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
