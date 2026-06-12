import { axiosInstance } from "@/lib/axios";
import type { Article } from "./types";

export async function getReadingList(): Promise<Article[]> {
  const { data } = await axiosInstance.get<Article[]>("/v1/reading-list");
  return data;
}

export async function saveToReadingList(articleId: string): Promise<void> {
  await axiosInstance.post("/v1/reading-list", { articleId });
}

export async function removeFromReadingList(articleId: string): Promise<void> {
  await axiosInstance.delete(`/v1/reading-list/${articleId}`);
}
