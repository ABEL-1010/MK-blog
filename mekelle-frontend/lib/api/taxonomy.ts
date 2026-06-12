import { axiosInstance } from "@/lib/axios";
import type { Category, Tag } from "./types";

export async function listCategories(): Promise<Category[]> {
  const { data } = await axiosInstance.get<Category[]>("/v1/categories");
  return data;
}

export async function listTags(): Promise<Tag[]> {
  const { data } = await axiosInstance.get<Tag[]>("/v1/tags");
  return data;
}
