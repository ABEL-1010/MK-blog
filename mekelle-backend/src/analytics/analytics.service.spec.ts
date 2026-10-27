import { AnalyticsService } from './analytics.service';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

describe('AnalyticsService', () => {
  const article = {
    id: 'article-1',
    title: 'Statistics in the city',
    slug: 'statistics-in-the-city',
    authorId: 'writer-1',
    author: { name: 'Writer' },
    categoryId: 'category-1',
    category: { name: 'Ideas' },
  };

  it('aggregates unique views and existing saves/comments by week', async () => {
    let adminQuery: Prisma.ArticleFindManyArgs | undefined;
    const now = new Date();
    const currentMonday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    currentMonday.setUTCDate(
      currentMonday.getUTCDate() - ((currentMonday.getUTCDay() + 6) % 7),
    );
    const prisma = {
      article: {
        findMany: jest.fn((args: Prisma.ArticleFindManyArgs) => {
          adminQuery = args;
          return Promise.resolve([article]);
        }),
      },
      $queryRaw: jest
        .fn()
        .mockResolvedValueOnce([
          { articleId: 'article-1', periodStart: currentMonday, count: 8 },
        ])
        .mockResolvedValueOnce([
          { articleId: 'article-1', periodStart: currentMonday, count: 2 },
        ])
        .mockResolvedValueOnce([
          { articleId: 'article-1', periodStart: currentMonday, count: 3 },
        ]),
    };
    const service = new AnalyticsService(prisma as unknown as PrismaService);

    const result = await service.listArticleAnalytics(
      { id: 'admin-1', role: 'ADMIN' },
      {
        period: 'week',
        categoryId: 'category-1',
        tagId: 'tag-1',
        authorId: 'writer-1',
        publishedFrom: '2026-01-01',
        publishedTo: '2026-03-31',
      },
    );

    expect(result.period).toBe('week');
    expect(result.buckets).toHaveLength(12);
    expect(result.articles[0].buckets[11]).toMatchObject({
      start: currentMonday.toISOString().slice(0, 10),
      views: 8,
      saves: 2,
      comments: 3,
    });
    expect(result.articles[0].totals).toMatchObject({
      views: 8,
      saves: 2,
      comments: 3,
      savesPerView: 0.25,
      commentsPerView: 0.375,
    });
    expect(adminQuery?.where).toMatchObject({
      authorId: 'writer-1',
      categoryId: 'category-1',
      tags: { some: { id: 'tag-1' } },
      publishedAt: {
        gte: new Date('2026-01-01T00:00:00.000Z'),
        lt: new Date('2026-04-01T00:00:00.000Z'),
      },
    });
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(3);
  });

  it('restricts a writer to their own articles even if they request another author', async () => {
    let writerQuery: Prisma.ArticleFindManyArgs | undefined;
    const prisma = {
      article: {
        findMany: jest.fn((args: Prisma.ArticleFindManyArgs) => {
          writerQuery = args;
          return Promise.resolve([]);
        }),
      },
      $queryRaw: jest.fn(),
    };
    const service = new AnalyticsService(prisma as unknown as PrismaService);

    const result = await service.listArticleAnalytics(
      { id: 'writer-1', role: 'WRITER' },
      { period: 'month', authorId: 'writer-2' },
    );

    expect(writerQuery?.where?.authorId).toBe('writer-1');
    expect(result.period).toBe('month');
    expect(result.buckets).toHaveLength(12);
    expect(result.articles).toEqual([]);
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });
});
