"use client";

import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { ArticleStatusSelect } from "@/components/admin/article-status-select";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useArticles, useDeleteArticle, useUpdateArticle } from "@/hooks/use-articles";
import type { ContentStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export default function AdminEditorialPage() {
  const { data: allArticles = [], isLoading } = useArticles();
  const updateArticle = useUpdateArticle();
  const deleteArticle = useDeleteArticle();

  const editorial = allArticles.filter((article) => article.editorial);

  async function setEditorial(id: string, value: boolean) {
    try {
      await updateArticle.mutateAsync({ id, input: { editorial: value } });
      toast.success(value ? "Added to Editorial Weekly" : "Removed from Editorial Weekly");
    } catch {
      toast.error("Couldn't update.");
    }
  }

  async function changeStatus(id: string, status: ContentStatus) {
    try {
      await updateArticle.mutateAsync({ id, input: { status } });
      toast.success(status === "PUBLISHED" ? "Published" : `Moved to ${status.toLowerCase()}`);
    } catch {
      toast.error("Couldn't update status.");
    }
  }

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Editorial Weekly</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Curate the articles that appear in the Editorial Weekly section.
          </p>
        </div>
        <Button asChild>
          <Link href="/write?editorial=1">
            <Plus className="size-4" />
            New editorial
          </Link>
        </Button>
      </div>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Editorial</TableHead>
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
            ) : editorial.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No editorial articles yet. Create one or mark an existing article editorial.
                </TableCell>
              </TableRow>
            ) : (
              editorial.map((article) => (
                <TableRow key={article.id}>
                  <TableCell>
                    <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                      {article.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(article.publishedAt ?? article.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {article.author.name}
                  </TableCell>
                  <TableCell>
                    <ArticleStatusSelect
                      value={article.status}
                      onChange={(status) => changeStatus(article.id, status)}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={article.editorial}
                      onCheckedChange={(checked) => setEditorial(article.id, checked)}
                      aria-label="Toggle editorial"
                    />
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
