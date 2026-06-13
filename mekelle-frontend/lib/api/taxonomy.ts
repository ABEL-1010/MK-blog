import { axiosInstance } from "@/lib/axios";
import type { Category, CategoryInput, Tag, TagInput } from "./types";

// ── Categories ──
export async function listCategories(): Promise<Category[]> {
  const { data } = await axiosInstance.get<Category[]>("/v1/categories");
  return data;
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const { data } = await axiosInstance.post<Category>("/v1/categories", input);
  return data;
}

export async function updateCategory(id: string, input: Partial<CategoryInput>): Promise<Category> {
  const { data } = await axiosInstance.patch<Category>(`/v1/categories/${id}`, input);
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  await axiosInstance.delete(`/v1/categories/${id}`);
}

// ── Tags ──
export async function listTags(): Promise<Tag[]> {
  const { data } = await axiosInstance.get<Tag[]>("/v1/tags");
  return data;
}

export async function createTag(input: TagInput): Promise<Tag> {
  const { data } = await axiosInstance.post<Tag>("/v1/tags", input);
  return data;
}

export async function updateTag(id: string, input: Partial<TagInput>): Promise<Tag> {
  const { data } = await axiosInstance.patch<Tag>(`/v1/tags/${id}`, input);
  return data;
}

export async function deleteTag(id: string): Promise<void> {
  await axiosInstance.delete(`/v1/tags/${id}`);
}
