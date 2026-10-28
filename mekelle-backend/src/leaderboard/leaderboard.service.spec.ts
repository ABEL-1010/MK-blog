import { Logger } from '@nestjs/common';
import { MlService, MlServiceError } from '../ml/ml.service';
import { MlRankedAuthor } from '../ml/ml.types';
import { PrismaService } from '../prisma/prisma.service';
import {
  LeaderboardService,
  RANKING_CONFIDENCE,
  RANKING_WEIGHTS,
} from './leaderboard.service';

const user = (
  id: string,
  name: string,
  articles: number,
  comments: number,
) => ({
  id,
  name,
  image: null,
  username: null,
  headline: null,
  _count: { articles, comments },
});

const ranked = (id: string, rank: number, score: number): MlRankedAuthor => ({
  rank,
  id,
  name: null,
  score,
  z_scores: { articles: 1, views: 0.5, save_rate: 0.25, comments: -0.125 },
  save_rate: 0.1,
  save_rate_lower: 0.05,
});

describe('LeaderboardService', () => {
  //the error is
  let prisma: {
    user: { findMany: jest.Mock };
    article: { findMany: jest.Mock };
    $queryRaw: jest.Mock;
  };
  let ml: { rankAuthors: jest.Mock };
  let service: LeaderboardService;

  beforeEach(() => {
    prisma = {
      user: {
        findMany: jest
          .fn()
          .mockResolvedValue([
            user('prolific', 'Prolific', 5, 0),
            user('popular', 'Popular', 2, 1),
            user('idle', 'Idle', 0, 0),
          ]),
      },
      article: {
        findMany: jest.fn().mockResolvedValue([
          {
            authorId: 'popular',
            viewCount: 900,
            _count: { readingListedBy: 80 },
          },
          {
            authorId: 'popular',
            viewCount: 100,
            _count: { readingListedBy: 20 },
          },
          {
            authorId: 'prolific',
            viewCount: 50,
            _count: { readingListedBy: 1 },
          },
        ]),
      },
      // Comments received, already excluding self-comments in SQL.
      $queryRaw: jest
        .fn()
        .mockResolvedValue([{ authorId: 'popular', count: 40 }]),
    };
    ml = { rankAuthors: jest.fn() };
    service = new LeaderboardService(
      prisma as unknown as PrismaService,
      ml as unknown as MlService,
    );
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => jest.restoreAllMocks());

  it('sends aggregated activity of eligible authors to the ML service', async () => {
    ml.rankAuthors.mockResolvedValue([
      ranked('popular', 1, 0.9),
      ranked('prolific', 2, -0.9),
    ]);

    await service.list();

    expect(ml.rankAuthors).toHaveBeenCalledWith(
      [
        {
          id: 'prolific',
          name: 'Prolific',
          articles: 5,
          views: 50,
          saves: 1,
          comments: 0,
        },
        {
          id: 'popular',
          name: 'Popular',
          articles: 2,
          views: 1000,
          saves: 100,
          comments: 40,
        },
      ],
      { weights: RANKING_WEIGHTS, confidence: RANKING_CONFIDENCE },
    );
  });

  it('defines weights for every metric that sum to 1', () => {
    expect(Object.keys(RANKING_WEIGHTS).sort()).toEqual([
      'articles',
      'comments',
      'save_rate',
      'views',
    ]);
    const total = Object.values(RANKING_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1);
  });

  it('uses the ML order and exposes the statistics', async () => {
    ml.rankAuthors.mockResolvedValue([
      ranked('popular', 1, 0.9),
      ranked('prolific', 2, -0.9),
    ]);

    const result = await service.list();

    expect(result.map((r) => [r.rank, r.id])).toEqual([
      [1, 'popular'],
      [2, 'prolific'],
    ]);
    expect(result[0]).toMatchObject({
      rankingMethod: 'statistical',
      score: 0.9,
      points: 21,
      viewCount: 1000,
      saveCount: 100,
      commentsReceived: 40,
      saveRateLower: 0.05,
      zScores: { articles: 1, views: 0.5, saveRate: 0.25, comments: -0.125 },
    });
  });

  it('falls back to points when the ML service fails', async () => {
    ml.rankAuthors.mockRejectedValue(new MlServiceError('connection refused'));

    const result = await service.list();

    expect(result.map((r) => [r.rank, r.id, r.points])).toEqual([
      [1, 'prolific', 50],
      [2, 'popular', 21],
    ]);
    expect(result[0]).toMatchObject({
      rankingMethod: 'points',
      score: null,
      zScores: null,
      saveRate: 0.02,
    });
  });

  it('caps saves at views before sending them to the ML service', async () => {
    prisma.article.findMany.mockResolvedValue([
      {
        authorId: 'prolific',
        viewCount: 2,
        _count: { readingListedBy: 3 },
      },
    ]);
    ml.rankAuthors.mockResolvedValue([ranked('prolific', 1, 0.5)]);

    const result = await service.list();

    const sent = (
      ml.rankAuthors.mock.calls[0] as [{ id: string; saves: number }[]]
    )[0];
    expect(sent.find((a) => a.id === 'prolific')?.saves).toBe(2);
    // The raw count is still shown on the page.
    expect(result.find((r) => r.id === 'prolific')?.saveCount).toBe(3);
  });

  it('caps the fallback save rate at 1', async () => {
    prisma.article.findMany.mockResolvedValue([
      {
        authorId: 'prolific',
        viewCount: 2,
        _count: { readingListedBy: 3 },
      },
    ]);
    ml.rankAuthors.mockRejectedValue(new MlServiceError('down'));

    const result = await service.list();

    expect(result.find((r) => r.id === 'prolific')?.saveRate).toBe(1);
  });

  it('excludes self-comments from comments received', async () => {
    ml.rankAuthors.mockResolvedValue([]);

    await service.list();

    const [query] = prisma.$queryRaw.mock.calls[0] as [{ sql: string }];
    expect(query.sql).toContain('c."authorId" <> a."authorId"');
    expect(query.sql).toContain(`a."status" = 'PUBLISHED'`);
  });

  it('skips the ML call when nobody has any points', async () => {
    prisma.user.findMany.mockResolvedValue([user('idle', 'Idle', 0, 0)]);
    prisma.article.findMany.mockResolvedValue([]);
    prisma.$queryRaw.mockResolvedValue([]);

    expect(await service.list()).toEqual([]);
    expect(ml.rankAuthors).not.toHaveBeenCalled();
  });

  describe('methodology', () => {
    it('reports the weights and confidence the ranking actually uses', () => {
      const result = service.methodology();

      expect(result.confidence).toBe(RANKING_CONFIDENCE);
      expect(
        Object.fromEntries(result.metrics.map((m) => [m.key, m.weight])),
      ).toEqual({
        articles: RANKING_WEIGHTS.articles,
        views: RANKING_WEIGHTS.views,
        saveRate: RANKING_WEIGHTS.save_rate,
        comments: RANKING_WEIGHTS.comments,
      });
    });

    it('uses the same metric keys as the entries’ zScores', async () => {
      ml.rankAuthors.mockResolvedValue([ranked('popular', 1, 0.9)]);
      const [entry] = await service.list();

      const keys = service.methodology().metrics.map((m) => m.key);

      expect(keys.sort()).toEqual(Object.keys(entry.zScores!).sort());
    });

    it('describes the fallback with the real point values', () => {
      const { fallback, maxEntries } = service.methodology();

      expect(fallback).toMatchObject({ articlePoints: 10, commentPoints: 1 });
      expect(fallback.formula).toBe('points = articles × 10 + comments × 1');
      expect(maxEntries).toBe(50);
    });

    it('needs no database or ML call', () => {
      service.methodology();

      expect(prisma.user.findMany).not.toHaveBeenCalled();
      expect(ml.rankAuthors).not.toHaveBeenCalled();
    });
  });
});
