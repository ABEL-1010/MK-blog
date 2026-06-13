import { axiosInstance } from "@/lib/axios";
import type { AdminUser, UpdateUserInput } from "./types";

export async function listUsers(): Promise<AdminUser[]> {
  const { data } = await axiosInstance.get<AdminUser[]>("/v1/admin/users");
  return data;
}

export async function updateUser(id: string, input: UpdateUserInput): Promise<AdminUser> {
  const { data } = await axiosInstance.patch<AdminUser>(`/v1/admin/users/${id}`, input);
  return data;
}

export async function deleteUser(id: string): Promise<void> {
  await axiosInstance.delete(`/v1/admin/users/${id}`);
}
