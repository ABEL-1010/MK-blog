import { Injectable, Logger } from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { MlService } from '../ml/ml.service';
import { PrismaService } from '../prisma/prisma.service';
import { LeaderboardEntryDto } from './dto/leaderboard-entry.dto';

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
        saves: a.saveCount,
        comments: a.commentsReceived,
      })),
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
          author.viewCount > 0 ? round(author.saveCount / author.viewCount) : 0,
        saveRateLower: null,
        zScores: null,
      }));
  }

  /** Per-author counts: articles and comments written, plus engagement received. */
  private async loadActivity(): Promise<AuthorActivity[]> {
    const [users, articles] = await Promise.all([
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
          _count: { select: { readingListedBy: true, comments: true } },
        },
      }),
    ]);

    const engagement = new Map<
      string,
      { views: number; saves: number; comments: number }
    >();
    for (const article of articles) {
      const totals = engagement.get(article.authorId) ?? {
        views: 0,
        saves: 0,
        comments: 0,
      };
      totals.views += article.viewCount;
      totals.saves += article._count.readingListedBy;
      totals.comments += article._count.comments;
      engagement.set(article.authorId, totals);
    }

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
        commentsReceived: received?.comments ?? 0,
        points: articleCount * ARTICLE_POINTS + commentCount * COMMENT_POINTS,
      };
    });
  }
}

function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
