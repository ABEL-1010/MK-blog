// Request and response shapes of the Python ML service (mekelle-ml).
// Field names follow the Python side, which uses snake_case.

export interface MlAuthorActivity {
  id: string;
  name?: string | null;
  articles: number;
  views: number;
  saves: number;
  comments: number;
}

export type MlRankingMetric = 'articles' | 'views' | 'save_rate' | 'comments';

export interface MlRankAuthorsOptions {
  /** Confidence level for the Wilson interval on the save rate. */
  confidence?: number;
  /** Weight of each z-scored metric in the final score. */
  weights?: Partial<Record<MlRankingMetric, number>>;
}

export interface MlRankedAuthor {
  rank: number;
  id: string;
  name: string | null;
  score: number;
  z_scores: Record<MlRankingMetric, number>;
  save_rate: number;
  save_rate_lower: number;
}
