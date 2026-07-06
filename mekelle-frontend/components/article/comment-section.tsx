"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import {
  useAddComment,
  useComments,
  useDeleteComment,
  useUpdateComment,
} from "@/hooks/use-comments";
import type { Comment } from "@/lib/api/comments";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function Avatar({ name, size = "md" }: { name: string; size?: "md" | "sm" }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-muted font-medium text-muted-foreground",
        size === "md" ? "size-10 text-xs" : "size-8 text-[10px]",
      )}
    >
      {initials(name)}
    </span>
  );
}

export function CommentSection({
  articleId,
  articleAuthorId,
}: {
  articleId: string;
  articleAuthorId: string;
}) {
  const { data: session } = useSession();
  const me = session?.user;
  const isAdmin = (me as { role?: string } | undefined)?.role?.includes("ADMIN") ?? false;

  const { data: comments = [], isLoading } = useComments(articleId);
  const total = comments.reduce((n, c) => n + 1 + c.replies.length, 0);

  return (
    <section className="mt-12 border-t border-border pt-10">
      <h2 className="text-2xl font-semibold tracking-tight">Comments</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {total} {total === 1 ? "comment" : "comments"} on this post
      </p>

      <div className="mt-8 space-y-8">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">Be the first to comment.</p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              articleId={articleId}
              articleAuthorId={articleAuthorId}
              meId={me?.id}
              isAdmin={isAdmin}
            />
          ))
        )}
      </div>

      <div className="mt-10">
        {me ? (
          <Composer articleId={articleId} placeholder="Write a comment…" submitLabel="Comment" />
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link href="/auth/sign-in" className="font-medium text-primary hover:underline">
              Sign in
            </Link>{" "}
            to join the conversation.
          </p>
        )}
      </div>
    </section>
  );
}

function CommentItem({
  comment,
  articleId,
  articleAuthorId,
  meId,
  isAdmin,
  isReply = false,
}: {
  comment: Comment;
  articleId: string;
  articleAuthorId: string;
  meId?: string;
  isAdmin: boolean;
  isReply?: boolean;
}) {
  const updateComment = useUpdateComment(articleId);
  const deleteComment = useDeleteComment(articleId);
  const [replying, setReplying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.body);

  const isOwner = meId === comment.author.id;
  const canDelete = isOwner || meId === articleAuthorId || isAdmin;

  async function saveEdit() {
    const body = draft.trim();
    if (!body) return;
    try {
      await updateComment.mutateAsync({ id: comment.id, body });
      setEditing(false);
    } catch {
      toast.error("Couldn't save your edit.");
    }
  }

  async function remove() {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment.mutateAsync(comment.id);
    } catch {
      toast.error("Couldn't delete.");
    }
  }

  return (
    <div className="flex gap-3">
      <Avatar name={comment.author.name} size={isReply ? "sm" : "md"} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{comment.author.name}</span>
          <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
        </div>

        {editing ? (
          <div className="mt-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring/50"
            />
            <div className="mt-1.5 flex gap-2 text-xs font-medium">
              <button onClick={saveEdit} className="text-primary hover:underline">
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setDraft(comment.body);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1 text-[15px] leading-7 text-muted-foreground">{comment.body}</p>
        )}

        {!editing && (
          <div className="mt-1.5 flex items-center gap-3 text-xs font-medium text-muted-foreground">
            {!isReply && meId && (
              <button onClick={() => setReplying((v) => !v)} className="hover:text-foreground">
                Reply
              </button>
            )}
            {isOwner && (
              <button onClick={() => setEditing(true)} className="hover:text-foreground">
                Edit
              </button>
            )}
            {canDelete && (
              <button onClick={remove} className="hover:text-destructive">
                Delete
              </button>
            )}
          </div>
        )}

        {/* Replies (one level deep) */}
        {comment.replies.length > 0 && (
          <div className="mt-5 space-y-5">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                articleId={articleId}
                articleAuthorId={articleAuthorId}
                meId={meId}
                isAdmin={isAdmin}
                isReply
              />
            ))}
          </div>
        )}

        {replying && (
          <div className="mt-4">
            <Composer
              articleId={articleId}
              parentId={comment.id}
              placeholder={`Reply to ${comment.author.name}…`}
              submitLabel="Reply"
              onDone={() => setReplying(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Composer({
  articleId,
  parentId,
  placeholder,
  submitLabel,
  onDone,
}: {
  articleId: string;
  parentId?: string;
  placeholder: string;
  submitLabel: string;
  onDone?: () => void;
}) {
  const addComment = useAddComment(articleId);
  const [body, setBody] = useState("");

  async function submit() {
    const text = body.trim();
    if (!text) return;
    setBody("");
    try {
      await addComment.mutateAsync({ body: text, parentId });
      onDone?.();
    } catch {
      toast.error("Couldn't post your comment.");
      setBody(text);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex items-center gap-3 border-b border-border focus-within:border-foreground"
    >
      <input
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none"
      />
      <button
        type="submit"
        disabled={addComment.isPending || !body.trim()}
        className="text-sm font-semibold text-foreground transition-opacity hover:opacity-70 disabled:opacity-40"
      >
        {submitLabel}
      </button>
    </form>
  );
}
