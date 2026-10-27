import { useQuery } from "@tanstack/react-query";
import {
  listArticleAnalytics,
  type ArticleAnalyticsQuery,
} from "@/lib/api/analytics";

export function useArticleAnalytics(query: ArticleAnalyticsQuery) {
  return useQuery({
    queryKey: ["analytics", "articles", query],
    queryFn: () => listArticleAnalytics(query),
  });
}
