import { BadRequestException, Injectable } from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsQueryDto } from './dto/analytics-query.dto';

type AnalyticsPeriod = 'week' | 'month';
type RawCount = { articleId: string; periodStart: Date; count: number };
type ActivityCounts = { views: number; saves: number; comments: number };

const EMPTY_COUNTS = (): ActivityCounts => ({
  views: 0,
  saves: 0,
  comments: 0,
});

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async listArticleAnalytics(
    actor: { id: string; role?: string },
    query: AnalyticsQueryDto,
  ) {
    const period = query.period ?? 'week';
    const isAdmin = String(actor.role ?? '')
      .split(',')
      .map((role) => role.trim())
      .includes('ADMIN');
    const { startsAt, endsAt, buckets } = getPeriodWindow(period);
    if (
      query.publishedFrom &&
      query.publishedTo &&
      query.publishedFrom > query.publishedTo
    ) {
      throw new BadRequestException(
        'Publication start date must be on or before end date',
      );
    }

    const publishedAt =
      query.publishedFrom || query.publishedTo
        ? {
            ...(query.publishedFrom
              ? {
                  gte: new Date(
                    `${query.publishedFrom.slice(0, 10)}T00:00:00.000Z`,
                  ),
                }
              : {}),
            ...(query.publishedTo
              ? {
                  lt: nextUtcDay(
                    new Date(`${query.publishedTo.slice(0, 10)}T00:00:00.000Z`),
                  ),
                }
              : {}),
          }
        : undefined;

    const articles = await this.prisma.article.findMany({
      where: {
        status: ContentStatus.PUBLISHED,
        authorId: isAdmin ? query.authorId : actor.id,
        categoryId: query.categoryId,
        tags: query.tagId ? { some: { id: query.tagId } } : undefined,
        publishedAt,
      },
      orderBy: [{ publishedAt: 'desc' }, { title: 'asc' }],
      select: {
        id: true,
        title: true,
        slug: true,
        authorId: true,
        author: { select: { name: true } },
        categoryId: true,
        category: { select: { name: true } },
      },
    });

    if (articles.length === 0) {
      return {
        period,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        buckets: buckets.map((start) => ({
          start: dateKey(start),
          ...EMPTY_COUNTS(),
        })),
        totals: {
          ...EMPTY_COUNTS(),
          savesPerView: null,
          commentsPerView: null,
        },
        articles: [],
      };
    }

    const articleIds = articles.map((article) => article.id);
    const [views, saves, comments] = await Promise.all([
      this.countByPeriod('article_view', articleIds, period, startsAt, endsAt),
      this.countByPeriod(
        'reading_list_item',
        articleIds,
        period,
        startsAt,
        endsAt,
      ),
      this.countByPeriod('comment', articleIds, period, startsAt, endsAt),
    ]);

    const activityByArticleAndBucket = new Map<string, ActivityCounts>();
    const merge = (rows: RawCount[], key: 'views' | 'saves' | 'comments') => {
      for (const row of rows) {
        const bucket = dateKey(row.periodStart);
        const mapKey = `${row.articleId}:${bucket}`;
        const counts = activityByArticleAndBucket.get(mapKey) ?? EMPTY_COUNTS();
        counts[key] = row.count;
        activityByArticleAndBucket.set(mapKey, counts);
      }
    };
    merge(views, 'views');
    merge(saves, 'saves');
    merge(comments, 'comments');

    const bucketTotals = buckets.map((start) => ({
      start: dateKey(start),
      ...EMPTY_COUNTS(),
    }));
    const bucketIndex = new Map(
      bucketTotals.map((bucket, index) => [bucket.start, index]),
    );

    const articleResults = articles.map((article) => {
      const byPeriod = bucketTotals.map((bucket) => {
        const counts =
          activityByArticleAndBucket.get(`${article.id}:${bucket.start}`) ??
          EMPTY_COUNTS();
        const index = bucketIndex.get(bucket.start);
        if (index !== undefined) {
          bucketTotals[index].views += counts.views;
          bucketTotals[index].saves += counts.saves;
          bucketTotals[index].comments += counts.comments;
        }
        return { ...bucket, ...counts };
      });
      const totals = byPeriod.reduce(
        (sum, bucket) => ({
          views: sum.views + bucket.views,
          saves: sum.saves + bucket.saves,
          comments: sum.comments + bucket.comments,
        }),
        EMPTY_COUNTS(),
      );
      return {
        id: article.id,
        title: article.title,
        slug: article.slug,
        authorId: article.authorId,
        authorName: article.author.name,
        categoryId: article.categoryId,
        categoryName: article.category?.name ?? null,
        buckets: byPeriod,
        totals: {
          ...totals,
          savesPerView: ratio(totals.saves, totals.views),
          commentsPerView: ratio(totals.comments, totals.views),
        },
      };
    });

    const totals = bucketTotals.reduce(
      (sum, bucket) => ({
        views: sum.views + bucket.views,
        saves: sum.saves + bucket.saves,
        comments: sum.comments + bucket.comments,
      }),
      EMPTY_COUNTS(),
    );

    return {
      period,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      buckets: bucketTotals,
      totals: {
        ...totals,
        savesPerView: ratio(totals.saves, totals.views),
        commentsPerView: ratio(totals.comments, totals.views),
      },
      articles: articleResults,
    };
  }

  private countByPeriod(
    table: 'article_view' | 'reading_list_item' | 'comment',
    articleIds: string[],
    period: AnalyticsPeriod,
    startsAt: Date,
    endsAt: Date,
  ): Promise<RawCount[]> {
    const truncatedPeriod =
      period === 'week'
        ? Prisma.sql`date_trunc('week', "createdAt")`
        : Prisma.sql`date_trunc('month', "createdAt")`;

    return this.prisma.$queryRaw<RawCount[]>(Prisma.sql`
      SELECT "articleId", ${truncatedPeriod} AS "periodStart", COUNT(*)::int AS count
      FROM ${Prisma.raw(`"${table}"`)}
      WHERE "articleId" IN (${Prisma.join(articleIds)})
        AND "createdAt" >= ${startsAt}
        AND "createdAt" < ${endsAt}
      GROUP BY "articleId", ${truncatedPeriod}
    `);
  }
}

function getPeriodWindow(period: AnalyticsPeriod, now = new Date()) {
  const current = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  if (period === 'week') {
    current.setUTCDate(current.getUTCDate() - ((current.getUTCDay() + 6) % 7));
  } else {
    current.setUTCDate(1);
  }

  const startsAt = new Date(current);
  const buckets: Date[] = [];
  if (period === 'week') {
    startsAt.setUTCDate(startsAt.getUTCDate() - 11 * 7);
    for (let index = 0; index < 12; index += 1) {
      const bucket = new Date(startsAt);
      bucket.setUTCDate(bucket.getUTCDate() + index * 7);
      buckets.push(bucket);
    }
  } else {
    startsAt.setUTCMonth(startsAt.getUTCMonth() - 11);
    for (let index = 0; index < 12; index += 1) {
      const bucket = new Date(startsAt);
      bucket.setUTCMonth(bucket.getUTCMonth() + index);
      buckets.push(bucket);
    }
  }
  return { startsAt, endsAt: now, buckets };
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function ratio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

function nextUtcDay(date: Date): Date {
  date.setUTCDate(date.getUTCDate() + 1);
  return date;
}
