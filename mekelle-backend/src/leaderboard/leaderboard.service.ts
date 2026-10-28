import { Injectable, Logger } from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { MlService } from '../ml/ml.service';
import { MlRankingMetric } from '../ml/ml.types';
import { PrismaService } from '../prisma/prisma.service';
import { LeaderboardEntryDto } from './dto/leaderboard-entry.dto';

// The statistical ranking is defined here, not in the ML service: NestJS sends
// these values on every call, so this is the single place to tune the board.
// The score is the weighted sum of each metric's z-score. Weights sum to 1.
export const RANKING_WEIGHTS: Readonly<Record<MlRankingMetric, number>> = {
  articles: 0.4, // published articles
  views: 0.2, // log(1 + unique views)
  save_rate: 0.25, // Wilson lower bound of saves / views
  comments: 0.15, // log(1 + comments received, excluding self-comments)
};

// Confidence level of the Wilson interval used for the save rate.
export const RANKING_CONFIDENCE = 0.95;

// Points: a published article is worth far more than a comment, so the board
// rewards writing without ignoring engagement. Points are always returned, and
// they are the ranking used when the ML service is unavailable.
const ARTICLE_POINTS = 10;
const COMMENT_POINTS = 1;
const TOP_N = 50;

// Authors are users carrying the WRITER or ADMIN role (role is a comma-string).
const AUTHOR_ROLE_FILTER: Prisma.UserWhereInput = {
  OR: [{ role: { contains: 'WRITER' } }, { role: { contains: 'ADMIN' } }],
};

type AuthorActivity = Omit<
  LeaderboardEntryDto,
  'rank' | 'rankingMethod' | 'score' | 'saveRate' | 'saveRateLower' | 'zScores'
>;

@Injectable()
export class LeaderboardService {
  private readonly logger = new Logger(LeaderboardService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly ml: MlService,
  ) {}

  /**
   * Authors ranked best first.
   *
   * The ML service standardizes each metric (articles, log views, log
   * comments received, Wilson lower bound of the save rate) into z-scores and
   * ranks by their weighted sum. If it cannot be reached, the board falls back
   * to the simple points ranking so the page never breaks.
   */
  async list(): Promise<LeaderboardEntryDto[]> {
    // Only rank contributors who have actually done something.
    const authors = (await this.loadActivity()).filter((a) => a.points > 0);
    if (authors.length === 0) return [];

    try {
      return await this.rankStatistically(authors);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Falling back to points ranking: ${reason}`);
      return this.rankByPoints(authors);
    }
  }

  private async rankStatistically(
    authors: AuthorActivity[],
  ): Promise<LeaderboardEntryDto[]> {
    // Every eligible author is sent, not just the top N, because the z-scores
    // depend on the whole population.
    const ranked = await this.ml.rankAuthors(
      authors.map((a) => ({
        id: a.id,
        name: a.name,
        articles: a.articleCount,
        views: a.viewCount,
        saves: cappedSaves(a),
        comments: a.commentsReceived,
      })),
      { weights: { ...RANKING_WEIGHTS }, confidence: RANKING_CONFIDENCE },
    );

    const byId = new Map(authors.map((a) => [a.id, a]));
    return ranked
      .filter((r) => byId.has(r.id))
      .slice(0, TOP_N)
      .map((r, index) => ({
        rank: index + 1,
        ...byId.get(r.id)!,
        rankingMethod: 'statistical' as const,
        score: round(r.score),
        saveRate: round(r.save_rate),
        saveRateLower: round(r.save_rate_lower),
        zScores: {
          articles: round(r.z_scores.articles),
          views: round(r.z_scores.views),
          saveRate: round(r.z_scores.save_rate),
          comments: round(r.z_scores.comments),
        },
      }));
  }

  private rankByPoints(authors: AuthorActivity[]): LeaderboardEntryDto[] {
    return [...authors]
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.articleCount - a.articleCount ||
          a.name.localeCompare(b.name),
      )
      .slice(0, TOP_N)
      .map((author, index) => ({
        rank: index + 1,
        ...author,
        rankingMethod: 'points' as const,
        score: null,
        saveRate:
          author.viewCount > 0
            ? round(cappedSaves(author) / author.viewCount)
            : 0,
        saveRateLower: null,
        zScores: null,
      }));
  }

  /** Per-author counts: articles and comments written, plus engagement received. */
  private async loadActivity(): Promise<AuthorActivity[]> {
    const [users, articles, commentsReceived] = await Promise.all([
      this.prisma.user.findMany({
        where: AUTHOR_ROLE_FILTER,
        select: {
          id: true,
          name: true,
          image: true,
          username: true,
          headline: true,
          _count: {
            select: {
              // Only published articles count toward the board.
              articles: { where: { status: ContentStatus.PUBLISHED } },
              comments: true,
            },
          },
        },
      }),
      this.prisma.article.findMany({
        where: { status: ContentStatus.PUBLISHED, author: AUTHOR_ROLE_FILTER },
        select: {
          authorId: true,
          // Unique views, see ArticleView.
          viewCount: true,
          _count: { select: { readingListedBy: true } },
        },
      }),
      // Comments received on published articles, excluding the author's own
      // comments, so authors cannot raise their score by replying to
      // themselves. Prisma's count filters cannot compare a comment's author
      // with its article's author, hence the join.
      this.prisma.$queryRaw<{ authorId: string; count: number }[]>(Prisma.sql`
        SELECT a."authorId", COUNT(*)::int AS count
        FROM "comment" c
        JOIN "article" a ON a."id" = c."articleId"
        WHERE a."status" = 'PUBLISHED'
          AND c."authorId" <> a."authorId"
        GROUP BY a."authorId"
      `),
    ]);

    const engagement = new Map<string, { views: number; saves: number }>();
    for (const article of articles) {
      const totals = engagement.get(article.authorId) ?? { views: 0, saves: 0 };
      totals.views += article.viewCount;
      totals.saves += article._count.readingListedBy;
      engagement.set(article.authorId, totals);
    }
    const commentsByAuthor = new Map(
      commentsReceived.map((row) => [row.authorId, row.count]),
    );

    return users.map((user) => {
      const articleCount = user._count.articles;
      const commentCount = user._count.comments;
      const received = engagement.get(user.id);
      return {
        id: user.id,
        name: user.name,
        image: user.image,
        username: user.username,
        headline: user.headline,
        articleCount,
        commentCount,
        viewCount: received?.views ?? 0,
        saveCount: received?.saves ?? 0,
        commentsReceived: commentsByAuthor.get(user.id) ?? 0,
        points: articleCount * ARTICLE_POINTS + commentCount * COMMENT_POINTS,
      };
    });
  }
}

/**
 * Saves capped at views. Saves can exceed recorded views (views restarted at
 * zero with unique-view tracking, and articles can be saved from a list),
 * but a save rate above 1 is meaningless and breaks the Wilson interval.
 * The raw saveCount is still returned for display.
 */
function cappedSaves(author: { saveCount: number; viewCount: number }) {
  return Math.min(author.saveCount, author.viewCount);
}

function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
