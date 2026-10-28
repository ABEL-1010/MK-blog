import { Injectable, Logger } from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { MlService } from '../ml/ml.service';
import { MlRankingMetric } from '../ml/ml.types';
import { PrismaService } from '../prisma/prisma.service';
import { LeaderboardEntryDto } from './dto/leaderboard-entry.dto';
import {
  LeaderboardMethodologyDto,
  LeaderboardMetricDto,
} from './dto/leaderboard-methodology.dto';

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

// How each metric is described to readers. Weights are not repeated here:
// methodology() reads them from RANKING_WEIGHTS, so the text and the math
// cannot drift apart. Keys match the zScores of each leaderboard entry.
const METRIC_DESCRIPTIONS: Record<
  MlRankingMetric,
  Omit<LeaderboardMetricDto, 'weight'>
> = {
  articles: {
    key: 'articles',
    label: 'Published articles',
    transform: 'articles',
    description:
      'How much an author has written. Only published articles count.',
  },
  views: {
    key: 'views',
    label: 'Reach',
    transform: 'log(1 + unique views)',
    description:
      'Views are heavily right-skewed: a few viral articles get most of them. The log pulls in that long tail so one viral post cannot dominate, and the 1 avoids log(0).',
  },
  save_rate: {
    key: 'saveRate',
    label: 'Save rate',
    transform: 'Wilson lower bound of saves / views',
    description:
      'The pessimistic end of the confidence interval for the share of readers who save an article. Few views mean a wide interval and a low bound, so 1 save from 2 views (about 9%) ranks below 40 saves from 100 views (about 31%). Saves are capped at views.',
  },
  comments: {
    key: 'comments',
    label: 'Discussion',
    transform: 'log(1 + comments received)',
    description:
      'Comments other people leave on the author’s published articles. The author’s own replies are not counted. Log-transformed for the same reason as views.',
  },
};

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
   * How the board is ranked, built from the same constants the ranking uses.
   * The leaderboard page reads this instead of hard-coding numbers.
   */
  methodology(): LeaderboardMethodologyDto {
    const percent = Math.round(RANKING_CONFIDENCE * 100);
    return {
      formula: 'score = Σ weight × z-score',
      confidence: RANKING_CONFIDENCE,
      metrics: (Object.keys(RANKING_WEIGHTS) as MlRankingMetric[]).map(
        (metric) => ({
          ...METRIC_DESCRIPTIONS[metric],
          weight: RANKING_WEIGHTS[metric],
        }),
      ),
      steps: [
        {
          title: 'Measure',
          formula:
            'articles, log(1 + views), save-rate bound, log(1 + comments)',
          description:
            'Each author gets four numbers. Views and comments are log-transformed to reduce skew.',
        },
        {
          title: 'Bound the save rate',
          formula: `lower end of the ${percent}% Wilson interval for saves / views`,
          description:
            'Ranking by the lower bound rewards save rates that are both high and backed by enough views.',
        },
        {
          title: 'Standardize',
          formula: 'z = (x − mean) / standard deviation',
          description:
            'Each metric is converted to a z-score across all ranked authors. 0 means average, and +1 means one standard deviation above average. This makes metrics with different units comparable. A metric where every author is equal gives everyone 0.',
        },
        {
          title: 'Combine',
          formula: 'score = Σ weight × z-score',
          description:
            'The weighted z-scores are added up. Weights sum to 1, so the score is also measured in standard deviations from the average author.',
        },
      ],
      fallback: {
        formula: `points = articles × ${ARTICLE_POINTS} + comments × ${COMMENT_POINTS}`,
        articlePoints: ARTICLE_POINTS,
        commentPoints: COMMENT_POINTS,
        description:
          'Used when the statistics service is unavailable. Each entry’s rankingMethod says which ranking produced the board.',
      },
      eligibility: 'Writers and admins with at least 1 point',
      maxEntries: TOP_N,
    };
  }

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
