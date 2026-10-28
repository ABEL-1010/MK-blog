import { axiosInstance } from "@/lib/axios";

/** Which ranking produced the board: the ML service, or the points fallback. */
export type RankingMethod = "statistical" | "points";

export type LeaderboardMetricKey = "articles" | "views" | "saveRate" | "comments";

export interface LeaderboardEntry {
  rank: number;
  id: string;
  name: string;
  image: string | null;
  username: string | null;
  headline: string | null;
  /** Published articles. */
  articleCount: number;
  /** Comments written by the author. Used for points. */
  commentCount: number;
  /** Unique views on published articles. */
  viewCount: number;
  /** Reading-list saves of published articles. */
  saveCount: number;
  /** Comments others left on the author's articles. Used for the score. */
  commentsReceived: number;
  /** articles × 10 + comments × 1. Always present. */
  points: number;
  rankingMethod: RankingMethod;
  /** Weighted sum of z-scores, in standard deviations. Null in points mode. */
  score: number | null;
  /** saves / views, with saves capped at views. */
  saveRate: number;
  /** Lower end of the Wilson interval for the save rate. Null in points mode. */
  saveRateLower: number | null;
  /** Per-metric z-scores. Null in points mode. */
  zScores: Record<LeaderboardMetricKey, number> | null;
}

export interface LeaderboardMetric {
  key: LeaderboardMetricKey;
  label: string;
  weight: number;
  transform: string;
  description: string;
}

export interface LeaderboardStep {
  title: string;
  formula: string;
  description: string;
}

export interface LeaderboardMethodology {
  formula: string;
  /** Confidence level of the Wilson interval, e.g. 0.95. */
  confidence: number;
  metrics: LeaderboardMetric[];
  steps: LeaderboardStep[];
  fallback: {
    formula: string;
    articlePoints: number;
    commentPoints: number;
    description: string;
  };
  eligibility: string;
  maxEntries: number;
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const { data } = await axiosInstance.get<LeaderboardEntry[]>("/v1/leaderboard");
  return data;
}

export async function getLeaderboardMethodology(): Promise<LeaderboardMethodology> {
  const { data } = await axiosInstance.get<LeaderboardMethodology>(
    "/v1/leaderboard/methodology",
  );
  return data;
}
