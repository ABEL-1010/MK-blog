import { axiosInstance } from "@/lib/axios";

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  image: string | null;
  username: string | null;
  headline: string | null;
  articleCount: number;
  commentCount: number;
  points: number;
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { data } = await axiosInstance.get<LeaderboardEntry[]>("/v1/leaderboard");
  return data;
}
