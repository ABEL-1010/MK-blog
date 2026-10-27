import { axiosInstance } from "@/lib/axios";
import type { ArticleAnalyticsResponse } from "./types";

export interface ArticleAnalyticsQuery {
  period: "week" | "month";
  categoryId?: string;
  tagId?: string;
  authorId?: string;
}

export async function listArticleAnalytics(
  query: ArticleAnalyticsQuery,
): Promise<ArticleAnalyticsResponse> {
  const { data } = await axiosInstance.get<ArticleAnalyticsResponse>(
    "/v1/analytics/articles",
    { params: query },
  );
  return data;
}
