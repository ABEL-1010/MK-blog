import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMyMessages,
  getThread,
  getThreads,
  replyToThread,
  sendMessage,
} from "@/lib/api/messages";

const messageKeys = {
  mine: ["messages", "mine"] as const,
  threads: ["admin", "message-threads"] as const,
  thread: (userId: string) => ["admin", "message-thread", userId] as const,
};

// ── Writer ──
export function useMyMessages(enabled = true) {
  return useQuery({
    queryKey: messageKeys.mine,
    queryFn: getMyMessages,
    enabled,
    refetchInterval: 15000, // poll so admin replies appear without a refresh
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => sendMessage(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: messageKeys.mine }),
  });
}

// ── Admin ──
export function useThreads(enabled = true) {
  return useQuery({ queryKey: messageKeys.threads, queryFn: getThreads, enabled });
}

export function useThread(userId: string) {
  return useQuery({
    queryKey: messageKeys.thread(userId),
    queryFn: () => getThread(userId),
    enabled: Boolean(userId),
    refetchInterval: 15000,
  });
}

export function useReplyToThread(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => replyToThread(userId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: messageKeys.thread(userId) });
      qc.invalidateQueries({ queryKey: messageKeys.threads });
    },
  });
}
