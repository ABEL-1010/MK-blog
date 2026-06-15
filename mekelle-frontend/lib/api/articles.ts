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
  await axiosInstance.post(`/v1/articles/${id}/view`);
}
