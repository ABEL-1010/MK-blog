"use client";

import Link from "next/link";
import { Pencil, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDeleteArticle, useMyArticles } from "@/hooks/use-articles";
import { useReadingList, useRemoveFromReadingList } from "@/hooks/use-reading-list";
import { useSession } from "@/lib/auth-client";
import type { Article, ContentStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

const statusVariant: Record<ContentStatus, "default" | "secondary" | "outline"> = {
  PUBLISHED: "default",
  DRAFT: "secondary",
  ARCHIVED: "outline",
};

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
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Hi, {session.user.name.split(" ")[0]}
        </h1>
        <p className="mt-2 text-muted-foreground">Your work and your reading list.</p>
      </header>

      <Tabs defaultValue={isWriter ? "articles" : "reading"}>
        <TabsList>
          {isWriter && <TabsTrigger value="articles">My articles</TabsTrigger>}
          <TabsTrigger value="reading">Reading list</TabsTrigger>
        </TabsList>

        {isWriter && (
          <TabsContent value="articles" className="mt-6">
            <MyArticles />
          </TabsContent>
        )}

        <TabsContent value="reading" className="mt-6">
          <ReadingList />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MyArticles() {
  const { data: articles = [], isLoading } = useMyArticles();
  const deleteArticle = useDeleteArticle();

  async function remove(id: string) {
    try {
      await deleteArticle.mutateAsync(id);
      toast.success("Article deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">My articles</h2>
        <Button asChild size="sm" className="rounded-full">
          <Link href="/write">
            <Plus className="size-4" />
            New article
          </Link>
        </Button>
      </div>

      <div className="rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : articles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  You haven&apos;t written anything yet.
                </TableCell>
              </TableRow>
            ) : (
              articles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell>
                    <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                      {article.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[article.status]}>
                      {article.status.toLowerCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{article.viewCount}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(article.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button asChild variant="ghost" size="icon" aria-label="Edit">
                        <Link href={`/write?edit=${article.slug}`}>
                          <Pencil className="size-4" />
                        </Link>
                      </Button>
                      <ConfirmDelete
                        description={`Delete “${article.title}”? This can't be undone.`}
                        onConfirm={() => remove(article.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ReadingList() {
  const { data: articles = [], isLoading } = useReadingList();
  const remove = useRemoveFromReadingList();

  async function unsave(article: Article) {
    try {
      await remove.mutateAsync(article.id);
      toast.success("Removed from reading list");
    } catch {
      toast.error("Couldn't remove.");
    }
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold tracking-tight">Reading list</h2>

      <div className="rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Saved</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : articles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Nothing saved yet. Tap “Save” on any article to add it here.
                </TableCell>
              </TableRow>
            ) : (
              articles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell>
                    <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                      {article.title}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {article.author.name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(article.publishedAt ?? article.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Remove from reading list"
                        className="text-muted-foreground hover:text-foreground"
                        onClick={() => unsave(article)}
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
