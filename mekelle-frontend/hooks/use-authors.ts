import { useQuery } from "@tanstack/react-query";
import { getAuthor, listAuthors } from "@/lib/api/authors";

export const authorKeys = {
  all: ["authors"] as const,
  byId: (id: string) => ["authors", id] as const,
};

export function useAuthors() {
  return useQuery({ queryKey: authorKeys.all, queryFn: listAuthors });
}

export function useAuthor(id: string) {
  return useQuery({
    queryKey: authorKeys.byId(id),
    queryFn: () => getAuthor(id),
    enabled: Boolean(id),
  });
}
