import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getReadingList,
  removeFromReadingList,
  saveToReadingList,
} from "@/lib/api/reading-list";

export const readingListKeys = {
  all: ["reading-list"] as const,
};

export function useReadingList(enabled = true) {
  return useQuery({
    queryKey: readingListKeys.all,
    queryFn: getReadingList,
    enabled,
  });
}

export function useSaveToReadingList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (articleId: string) => saveToReadingList(articleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: readingListKeys.all }),
  });
}

export function useRemoveFromReadingList() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (articleId: string) => removeFromReadingList(articleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: readingListKeys.all }),
  });
}
