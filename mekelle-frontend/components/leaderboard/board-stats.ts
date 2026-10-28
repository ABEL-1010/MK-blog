import type { LeaderboardEntry, LeaderboardMetricKey } from "@/lib/api/leaderboard";

export const METRIC_ORDER: LeaderboardMetricKey[] = ["articles", "views", "saveRate", "comments"];

/** Used when the methodology endpoint has not answered. */
export const FALLBACK_METRIC_LABELS: Record<LeaderboardMetricKey, string> = {
  articles: "Published articles",
  views: "Reach",
  saveRate: "Save rate",
  comments: "Discussion",
};

/** Facts about the whole board that every row's breakdown needs. */
export interface BoardStats {
  /** Half-width of the shared z-score axis, so bars are comparable across rows. */
  domain: number;
  /**
   * Metrics where every author has the same value. Their z-scores are all 0,
   * so they do not affect the ranking yet.
   */
  flat: Record<LeaderboardMetricKey, boolean>;
  /** No author has a recorded view, so reach and save rate cannot differ. */
  noViews: boolean;
}

export function computeBoardStats(entries: LeaderboardEntry[]): BoardStats {
  const scored = entries.filter((e) => e.zScores !== null);
  const flat = Object.fromEntries(
    METRIC_ORDER.map((key) => [key, scored.every((e) => e.zScores![key] === 0)]),
  ) as Record<LeaderboardMetricKey, boolean>;

  const largest = Math.max(0, ...scored.flatMap((e) => METRIC_ORDER.map((k) => Math.abs(e.zScores![k]))));
  // Round up to a half step and never below 1, so small boards are not over-magnified.
  const domain = Math.max(1, Math.ceil(largest * 2) / 2);

  return { domain, flat, noViews: entries.every((e) => e.viewCount === 0) };
}

/** Plain-language reason a flat metric is not affecting the ranking. */
export function flatReason(key: LeaderboardMetricKey, board: BoardStats): string {
  if (board.noViews && key === "views") {
    return "No views have been recorded yet, so every author has 0 and reach cannot separate anyone.";
  }
  if (board.noViews && key === "saveRate") {
    return "A save rate needs views, and there are none yet, so it cannot separate anyone.";
  }
  return "Every author has the same value, so there is no spread and it cannot separate anyone.";
}
