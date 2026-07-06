import { axiosInstance } from "@/lib/axios";

export interface AdminSession {
  id: string;
  user: { id: string; name: string; email: string; role: string; image: string | null };
  ipAddress: string | null;
  userAgent: string | null;
  impersonatedBy: string | null;
  createdAt: string;
  expiresAt: string;
}

export async function listSessions(): Promise<AdminSession[]> {
  const { data } = await axiosInstance.get<AdminSession[]>("/v1/admin/sessions");
  return data;
}

export async function revokeSession(id: string): Promise<void> {
  await axiosInstance.delete(`/v1/admin/sessions/${id}`);
}
