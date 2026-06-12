import { axiosInstance } from "@/lib/axios";
import type { Author, AuthorDetail } from "./types";

export async function listAuthors(): Promise<Author[]> {
  const { data } = await axiosInstance.get<Author[]>("/v1/authors");
  return data;
}

export async function getAuthor(id: string): Promise<AuthorDetail> {
  const { data } = await axiosInstance.get<AuthorDetail>(`/v1/authors/${id}`);
  return data;
}
