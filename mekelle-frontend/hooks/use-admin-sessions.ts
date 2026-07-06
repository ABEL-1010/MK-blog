import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listSessions, revokeSession } from "@/lib/api/admin-sessions";

const sessionKey = ["admin", "sessions"] as const;

export function useSessions(enabled = true) {
  return useQuery({ queryKey: sessionKey, queryFn: listSessions, enabled });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => revokeSession(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: sessionKey }),
  });
}
