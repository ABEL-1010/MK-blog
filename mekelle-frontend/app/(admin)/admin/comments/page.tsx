"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Paginator } from "@/components/common/paginator";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useAdminComments,
  useAdminDeleteComment,
  useAdminUpdateComment,
} from "@/hooks/use-comments";
import type { AdminComment } from "@/lib/api/comments";
import { timeAgo } from "@/lib/format";

export default function AdminCommentsPage() {
  const { data: comments = [], isLoading } = useAdminComments();
  const deleteComment = useAdminDeleteComment();
  const [editing, setEditing] = useState<AdminComment | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const pageCount = Math.max(1, Math.ceil(comments.length / pageSize));
  const paged = comments.slice((page - 1) * pageSize, page * pageSize);

  async function remove(id: string) {
    try {
      await deleteComment.mutateAsync(id);
      toast.success("Comment deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Comments</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Moderate every comment readers leave on articles.
      </p>

      <div className="mt-6 rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Author</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>Article</TableHead>
              <TableHead>When</TableHead>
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
            ) : comments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No comments yet.
                </TableCell>
              </TableRow>
            ) : (
              paged.map((comment) => (
                <TableRow key={comment.id}>
                  <TableCell className="whitespace-nowrap text-sm font-medium">
                    {comment.author.name}
                    {comment.parentId && (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">reply</span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-sm">
                    <p className="line-clamp-2 text-sm text-muted-foreground">{comment.body}</p>
                  </TableCell>
                  <TableCell className="max-w-[12rem]">
                    <Link
                      href={`/articles/${comment.article.slug}`}
                      className="line-clamp-1 text-sm hover:underline"
                    >
                      {comment.article.title}
                    </Link>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {timeAgo(comment.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit"
                        onClick={() => setEditing(comment)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <ConfirmDelete
                        description="Delete this comment? This can't be undone."
                        onConfirm={() => remove(comment.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && comments.length > 0 && (
        <Paginator
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      <EditCommentDialog comment={editing} onOpenChange={(open) => !open && setEditing(null)} />
    </div>
  );
}

function EditCommentDialog({
  comment,
  onOpenChange,
}: {
  comment: AdminComment | null;
  onOpenChange: (open: boolean) => void;
}) {
  const updateComment = useAdminUpdateComment();
  const [body, setBody] = useState("");

  useEffect(() => {
    if (comment) setBody(comment.body);
  }, [comment]);

  async function save() {
    if (!comment || !body.trim()) return;
    try {
      await updateComment.mutateAsync({ id: comment.id, body: body.trim() });
      toast.success("Comment updated");
      onOpenChange(false);
    } catch {
      toast.error("Couldn't save.");
    }
  }

  return (
    <Dialog open={Boolean(comment)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit comment</DialogTitle>
        </DialogHeader>
        <Textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={save} disabled={updateComment.isPending}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
