"use client";

import Link from "next/link";
import { toast } from "sonner";
import { BookmarkSimpleIcon, PencilSimpleIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useMyArticles } from "@/hooks/use-articles";
import { useReadingList, useRemoveFromReadingList } from "@/hooks/use-reading-list";
import { useSession } from "@/lib/auth-client";
import type { Article, ContentStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "";
  const isWriter = role.includes("WRITER") || role.includes("ADMIN");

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

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Hi, {session.user.name.split(" ")[0]}
        </h1>
        <p className="mt-2 text-muted-foreground">Your reading list and your work.</p>
      </header>

      {isWriter && <MyArticlesSection />}
      <ReadingListSection />
    </div>
  );
}

function MyArticlesSection() {
  const { data, isLoading } = useMyArticles();
  const articles = data ?? [];

  return (
    <section className="mb-12">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">My articles</h2>
        <Button asChild size="sm" className="rounded-full">
          <Link href="/write">
            <PlusIcon className="size-4" />
            New article
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <SkeletonRows />
      ) : articles.length === 0 ? (
        <EmptyCard text="You haven't written anything yet." />
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {articles.map((article) => (
            <li key={article.id} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                  {article.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Updated {formatDate(article.updatedAt)}
                </p>
              </div>
              <StatusBadge status={article.status} />
              <Button asChild variant="outline" size="sm" className="rounded-full">
                <Link href={`/write?edit=${article.slug}`}>
                  <PencilSimpleIcon className="size-4" />
                  Edit
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReadingListSection() {
  const { data, isLoading } = useReadingList();
  const remove = useRemoveFromReadingList();
  const articles = data ?? [];

  async function unsave(article: Article) {
    try {
      await remove.mutateAsync(article.id);
      toast.success("Removed from reading list");
    } catch {
      toast.error("Couldn't remove. Please try again.");
    }
  }

  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <BookmarkSimpleIcon className="size-5 text-muted-foreground" />
        <h2 className="text-xl font-semibold tracking-tight">Reading list</h2>
      </div>

      {isLoading ? (
        <SkeletonRows />
      ) : articles.length === 0 ? (
        <EmptyCard text="Nothing saved yet. Tap “Save” on any article to add it here." />
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {articles.map((article) => (
            <li key={article.id} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                  {article.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {article.author.name} · {formatDate(article.publishedAt ?? article.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => unsave(article)}
                aria-label="Remove from reading list"
                className="grid size-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <XIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: ContentStatus }) {
  const styles: Record<ContentStatus, string> = {
    PUBLISHED: "bg-primary/10 text-primary",
    DRAFT: "bg-muted text-muted-foreground",
    ARCHIVED: "bg-muted text-muted-foreground line-through",
  };
  return (
    <span className={`hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline ${styles[status]}`}>
      {status.toLowerCase()}
    </span>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}
