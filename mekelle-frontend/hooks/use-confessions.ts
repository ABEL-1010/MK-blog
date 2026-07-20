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
