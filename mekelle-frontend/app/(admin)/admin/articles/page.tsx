"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { ArticleStatusSelect } from "@/components/admin/article-status-select";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Paginator } from "@/components/common/paginator";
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

export default function AdminArticlesPage() {
  const { data: articles = [], isLoading } = useArticles();
  const updateArticle = useUpdateArticle();
  const deleteArticle = useDeleteArticle();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const pageCount = Math.max(1, Math.ceil(articles.length / pageSize));
  const paged = articles.slice((page - 1) * pageSize, page * pageSize);

  async function toggleFeatured(id: string, featured: boolean) {
    try {
      await updateArticle.mutateAsync({ id, input: { featured } });
      toast.success(featured ? "Marked as featured" : "Unfeatured");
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
      <h1 className="text-2xl font-semibold tracking-tight">Articles</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Manage every article — toggle featured, edit or delete.
      </p>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead className="text-center">Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : articles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No articles yet.
                </TableCell>
              </TableRow>
            ) : (
              paged.map((article) => (
                <TableRow key={article.id}>
                  <TableCell className="max-w-xs">
                    <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                      {article.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {article.category?.name ?? "Uncategorized"} ·{" "}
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
                  <TableCell className="text-right tabular-nums">{article.viewCount}</TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={article.featured}
                      onCheckedChange={(checked) => toggleFeatured(article.id, checked)}
                      aria-label="Toggle featured"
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

      {!isLoading && articles.length > 0 && (
        <Paginator
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
}
