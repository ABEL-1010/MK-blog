"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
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
  useConfessions,
  useDeleteConfession,
  useDeleteConfessionComment,
  useUpdateConfession,
  useUpdateConfessionComment,
} from "@/hooks/use-confessions";
import type { Confession, ConfessionComment } from "@/lib/api/confessions";
import { timeAgo } from "@/lib/format";

type Editing =
  | { kind: "confession"; id: string; text: string }
  | { kind: "comment"; id: string; text: string }
  | null;

export default function AdminConfessionsPage() {
  const { data: confessions = [], isLoading } = useConfessions();
  const deleteConfession = useDeleteConfession();
  const deleteComment = useDeleteConfessionComment();
  const [editing, setEditing] = useState<Editing>(null);

  const totalComments = confessions.reduce((n, c) => n + c.comments.length, 0);

  async function removeConfession(id: string) {
    try {
      await deleteConfession.mutateAsync(id);
      toast.success("Confession deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  async function removeComment(id: string) {
    try {
      await deleteComment.mutateAsync(id);
      toast.success("Comment deleted");
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Confessions</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Moderate the anonymous confession wall — edit or remove confessions and
        their comments.
      </p>

      {!isLoading && confessions.length > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          {confessions.length} confession{confessions.length > 1 ? "s" : ""} ·{" "}
          {totalComments} comment{totalComments === 1 ? "" : "s"}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
          ))
        ) : confessions.length === 0 ? (
          <p className="rounded-xl border border-border py-10 text-center text-muted-foreground">
            No confessions yet.
          </p>
        ) : (
          confessions.map((confession) => (
            <ConfessionRow
              key={confession.id}
              confession={confession}
              onEditConfession={(c) =>
                setEditing({ kind: "confession", id: c.id, text: c.text })
              }
              onEditComment={(cm) =>
                setEditing({ kind: "comment", id: cm.id, text: cm.text })
              }
              onDeleteConfession={removeConfession}
              onDeleteComment={removeComment}
            />
          ))
        )}
      </div>

      <EditDialog editing={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function ConfessionRow({
  confession,
  onEditConfession,
  onEditComment,
  onDeleteConfession,
  onDeleteComment,
}: {
  confession: Confession;
  onEditConfession: (c: Confession) => void;
  onEditComment: (cm: ConfessionComment) => void;
  onDeleteConfession: (id: string) => void;
  onDeleteComment: (id: string) => void;
}) {
  return (
    <div className="rounded-xl border border-border p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-foreground">{confession.text}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Anonymous · {timeAgo(confession.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Edit confession"
            onClick={() => onEditConfession(confession)}
          >
            <Pencil className="size-4" />
          </Button>
          <ConfirmDelete
            description="Delete this confession and all its comments? This can't be undone."
            onConfirm={() => onDeleteConfession(confession.id)}
          />
        </div>
      </div>

      {confession.comments.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
          {confession.comments.map((comment) => (
            <li
              key={comment.id}
              className="flex items-start justify-between gap-4 rounded-lg bg-muted/40 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm text-foreground">{comment.text}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Anonymous · {timeAgo(comment.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Edit comment"
                  onClick={() => onEditComment(comment)}
                >
                  <Pencil className="size-4" />
                </Button>
                <ConfirmDelete
                  description="Delete this comment? This can't be undone."
                  onConfirm={() => onDeleteComment(comment.id)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EditDialog({
  editing,
  onClose,
}: {
  editing: Editing;
  onClose: () => void;
}) {
  const updateConfession = useUpdateConfession();
  const updateComment = useUpdateConfessionComment();
  const [text, setText] = useState("");

  useEffect(() => {
    if (editing) setText(editing.text);
  }, [editing]);

  const saving = updateConfession.isPending || updateComment.isPending;

  async function save() {
    if (!editing) return;
    const value = text.trim();
    if (!value) return;
    try {
      if (editing.kind === "confession") {
        await updateConfession.mutateAsync({ id: editing.id, text: value });
      } else {
        await updateComment.mutateAsync({ commentId: editing.id, text: value });
      }
      toast.success("Saved");
      onClose();
    } catch {
      toast.error("Couldn't save.");
    }
  }

  return (
    <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Edit {editing?.kind === "comment" ? "comment" : "confession"}
          </DialogTitle>
        </DialogHeader>
        <Textarea
          rows={4}
          maxLength={500}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || text.trim().length === 0}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
