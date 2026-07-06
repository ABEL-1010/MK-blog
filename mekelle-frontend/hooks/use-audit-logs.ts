import { useQuery } from "@tanstack/react-query";
import { listAuditLogs, type AuditAction } from "@/lib/api/audit-logs";

export function useAuditLogs(action?: AuditAction, enabled = true) {
  return useQuery({
    queryKey: ["admin", "audit-logs", action ?? "all"],
    queryFn: () => listAuditLogs(action),
    enabled,
  });
}
