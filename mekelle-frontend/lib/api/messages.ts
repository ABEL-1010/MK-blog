import { axiosInstance } from "@/lib/axios";

export interface MessageSender {
  id: string;
  name: string;
  image: string | null;
}

export interface Message {
  id: string;
  body: string;
  fromAdmin: boolean;
  sender: MessageSender;
  readAt: string | null;
  createdAt: string;
}

export interface MessageThreadSummary {
  user: { id: string; name: string; email: string; image: string | null };
  lastMessage: { body: string; fromAdmin: boolean; createdAt: string } | null;
  unread: number;
}

// ── Writer (own thread) ──
export async function getMyMessages(): Promise<Message[]> {
  const { data } = await axiosInstance.get<Message[]>("/v1/messages");
  return data;
}

export async function sendMessage(body: string): Promise<Message> {
  const { data } = await axiosInstance.post<Message>("/v1/messages", { body });
  return data;
}

// ── Admin (inbox) ──
export async function getThreads(): Promise<MessageThreadSummary[]> {
  const { data } = await axiosInstance.get<MessageThreadSummary[]>("/v1/admin/messages");
  return data;
}

export async function getThread(userId: string): Promise<Message[]> {
  const { data } = await axiosInstance.get<Message[]>(`/v1/admin/messages/${userId}`);
  return data;
}

export async function replyToThread(userId: string, body: string): Promise<Message> {
  const { data } = await axiosInstance.post<Message>(`/v1/admin/messages/${userId}`, { body });
  return data;
}
