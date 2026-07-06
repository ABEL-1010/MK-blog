import { axiosInstance } from "@/lib/axios";

export type AuditAction = "SIGN_IN" | "SIGN_OUT" | "ROLE_CHANGED" | "ARTICLE_PUBLISHED";

export interface AuditLog {
  id: string;
  action: AuditAction;
  actorId: string | null;
  actorName: string | null;
  detail: string | null;
  ip: string | null;
  createdAt: string;
}

export async function listAuditLogs(action?: AuditAction): Promise<AuditLog[]> {
  const { data } = await axiosInstance.get<AuditLog[]>("/v1/admin/audit-logs", {
    params: action ? { action } : undefined,
  });
  return data;
}
