import { axiosInstance } from "@/lib/axios";
import type { Article, ArticleInput } from "./types";

export async function listArticles(): Promise<Article[]> {
  const { data } = await axiosInstance.get<Article[]>("/v1/articles");
  return data;
}

export async function getArticleBySlug(slug: string): Promise<Article> {
  const { data } = await axiosInstance.get<Article>(`/v1/articles/by-slug/${slug}`);
  return data;
}

export async function listMyArticles(): Promise<Article[]> {
  const { data } = await axiosInstance.get<Article[]>("/v1/articles/mine");
  return data;
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const { data } = await axiosInstance.post<Article>("/v1/articles", input);
  return data;
}

export async function updateArticle(
  id: string,
  input: Partial<ArticleInput>,
): Promise<Article> {
  const { data } = await axiosInstance.patch<Article>(`/v1/articles/${id}`, input);
  return data;
}

export async function deleteArticle(id: string): Promise<void> {
  await axiosInstance.delete(`/v1/articles/${id}`);
}

export async function recordArticleView(id: string): Promise<void> {
  const visitorId = getOrCreateVisitorId();
  await axiosInstance.post(`/v1/articles/${id}/view`, undefined, {
    headers: { "X-Visitor-ID": visitorId },
  });
}

const VISITOR_ID_STORAGE_KEY = "mekelle-blog:analytics-visitor-id";

function getOrCreateVisitorId(): string {
  const existing = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY);
  if (
    existing &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)
  ) {
    return existing;
  }

  const visitorId = window.crypto.randomUUID();
  window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, visitorId);
  return visitorId;
}
