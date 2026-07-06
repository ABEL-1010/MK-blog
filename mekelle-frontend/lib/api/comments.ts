import { axiosInstance } from "@/lib/axios";

export interface CommentAuthor {
  id: string;
  name: string;
  image: string | null;
  username: string | null;
}

export interface Comment {
  id: string;
  body: string;
  author: CommentAuthor;
  parentId: string | null;
  replies: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminComment {
  id: string;
  body: string;
  author: CommentAuthor;
  parentId: string | null;
  article: { id: string; title: string; slug: string };
  createdAt: string;
  updatedAt: string;
}

export async function listComments(articleId: string): Promise<Comment[]> {
  const { data } = await axiosInstance.get<Comment[]>(`/v1/articles/${articleId}/comments`);
  return data;
}

export async function listAllComments(): Promise<AdminComment[]> {
  const { data } = await axiosInstance.get<AdminComment[]>("/v1/admin/comments");
  return data;
}

export async function addComment(
  articleId: string,
  body: string,
  parentId?: string,
): Promise<Comment> {
  const { data } = await axiosInstance.post<Comment>(`/v1/articles/${articleId}/comments`, {
    body,
    parentId,
  });
  return data;
}

export async function updateComment(id: string, body: string): Promise<Comment> {
  const { data } = await axiosInstance.patch<Comment>(`/v1/comments/${id}`, { body });
  return data;
}

export async function deleteComment(id: string): Promise<void> {
  await axiosInstance.delete(`/v1/comments/${id}`);
}
