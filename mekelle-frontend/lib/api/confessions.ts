import { axiosInstance } from "@/lib/axios";

export interface ConfessionComment {
  id: string;
  text: string;
  createdAt: string;
}

export interface Confession {
  id: string;
  text: string;
  createdAt: string;
  comments: ConfessionComment[];
}

export async function listConfessions(): Promise<Confession[]> {
  const { data } = await axiosInstance.get<Confession[]>("/v1/confessions");
  return data;
}

export async function createConfession(text: string): Promise<Confession> {
  const { data } = await axiosInstance.post<Confession>("/v1/confessions", { text });
  return data;
}

export async function addConfessionComment(
  confessionId: string,
  text: string,
): Promise<ConfessionComment> {
  const { data } = await axiosInstance.post<ConfessionComment>(
    `/v1/confessions/${confessionId}/comments`,
    { text },
  );
  return data;
}
