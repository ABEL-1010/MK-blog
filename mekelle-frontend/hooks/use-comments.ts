import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addComment,
  deleteComment,
  listAllComments,
  listComments,
  updateComment,
} from "@/lib/api/comments";

const commentKey = (articleId: string) => ["comments", articleId] as const;
const adminCommentKey = ["admin", "comments"] as const;

export function useComments(articleId: string) {
  return useQuery({
    queryKey: commentKey(articleId),
    queryFn: () => listComments(articleId),
    enabled: Boolean(articleId),
  });
}

export function useAddComment(articleId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ body, parentId }: { body: string; parentId?: string }) =>
      addComment(articleId, body, parentId),
    onSuccess: () => qc.invalidateQueries({ queryKey: commentKey(articleId) }),
  });
}

export function useUpdateComment(articleId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => updateComment(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: commentKey(articleId) }),
  });
}

export function useDeleteComment(articleId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteComment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: commentKey(articleId) }),
  });
}

// ── Admin moderation ──
export function useAdminComments(enabled = true) {
  return useQuery({ queryKey: adminCommentKey, queryFn: listAllComments, enabled });
}

export function useAdminUpdateComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) => updateComment(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminCommentKey }),
  });
}

export function useAdminDeleteComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteComment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: adminCommentKey }),
  });
}
