import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createArticle,
  deleteArticle,
  getArticleBySlug,
  listArticles,
  listMyArticles,
  updateArticle,
} from "@/lib/api/articles";
import type { ArticleInput } from "@/lib/api/types";

export const articleKeys = {
  all: ["articles"] as const,
  mine: ["articles", "mine"] as const,
  bySlug: (slug: string) => ["articles", "slug", slug] as const,
};

export function useArticles() {
  return useQuery({ queryKey: articleKeys.all, queryFn: listArticles });
}

export function useMyArticles(enabled = true) {
  return useQuery({ queryKey: articleKeys.mine, queryFn: listMyArticles, enabled });
}

export function useArticle(slug: string) {
  return useQuery({
    queryKey: articleKeys.bySlug(slug),
    queryFn: () => getArticleBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useCreateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ArticleInput) => createArticle(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: articleKeys.all });
      queryClient.invalidateQueries({ queryKey: articleKeys.mine });
    },
  });
}

export function useUpdateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ArticleInput> }) =>
      updateArticle(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: articleKeys.all });
      queryClient.invalidateQueries({ queryKey: articleKeys.mine });
    },
  });
}

export function useDeleteArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteArticle(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: articleKeys.all });
      queryClient.invalidateQueries({ queryKey: articleKeys.mine });
    },
  });
}
