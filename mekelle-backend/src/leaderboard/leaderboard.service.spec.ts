import { Logger } from '@nestjs/common';
import { MlService, MlServiceError } from '../ml/ml.service';
import { MlRankedAuthor } from '../ml/ml.types';
import { PrismaService } from '../prisma/prisma.service';
import { LeaderboardService } from './leaderboard.service';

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
  let prisma: {
    user: { findMany: jest.Mock };
    article: { findMany: jest.Mock };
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
            _count: { readingListedBy: 80, comments: 30 },
          },
          {
            authorId: 'popular',
            viewCount: 100,
            _count: { readingListedBy: 20, comments: 10 },
          },
          {
            authorId: 'prolific',
            viewCount: 50,
            _count: { readingListedBy: 1, comments: 0 },
          },
        ]),
      },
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

    expect(ml.rankAuthors).toHaveBeenCalledWith([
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
    ]);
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

  it('skips the ML call when nobody has any points', async () => {
    prisma.user.findMany.mockResolvedValue([user('idle', 'Idle', 0, 0)]);
    prisma.article.findMany.mockResolvedValue([]);

    expect(await service.list()).toEqual([]);
    expect(ml.rankAuthors).not.toHaveBeenCalled();
  });
});
