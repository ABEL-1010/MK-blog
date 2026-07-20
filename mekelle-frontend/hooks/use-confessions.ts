import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addConfessionComment,
  createConfession,
  deleteConfession,
  deleteConfessionComment,
  listConfessions,
  updateConfession,
  updateConfessionComment,
} from "@/lib/api/confessions";

const confessionKeys = {
  all: ["confessions"] as const,
};

export function useConfessions() {
  return useQuery({
    queryKey: confessionKeys.all,
    queryFn: listConfessions,
  });
}

export function useCreateConfession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => createConfession(text),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: confessionKeys.all }),
  });
}

export function useAddConfessionComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ confessionId, text }: { confessionId: string; text: string }) =>
      addConfessionComment(confessionId, text),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: confessionKeys.all }),
  });
}

// ── Admin moderation ────────────────────────────────────────────

export function useUpdateConfession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, text }: { id: string; text: string }) =>
      updateConfession(id, text),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: confessionKeys.all }),
  });
}

export function useDeleteConfession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteConfession(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: confessionKeys.all }),
  });
}

export function useUpdateConfessionComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId, text }: { commentId: string; text: string }) =>
      updateConfessionComment(commentId, text),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: confessionKeys.all }),
  });
}

export function useDeleteConfessionComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => deleteConfessionComment(commentId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: confessionKeys.all }),
  });
}
