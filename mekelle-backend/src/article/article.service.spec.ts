import { BadRequestException, NotFoundException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { FeedService } from '../feed/feed.service';
import { PrismaService } from '../prisma/prisma.service';
import { ArticleService } from './article.service';

jest.mock('../common/sanitize/sanitize-html.util', () => ({
  sanitizeArticleHtml: (content: string) => content,
}));
jest.mock('../email/mailer', () => ({
  sendNewArticleEmail: jest.fn(),
}));

describe('ArticleService unique view counting', () => {
  const viewerId = 'c2b9f4ce-f8df-4ab8-86c0-469e3544ad5b';
  let transaction: {
    article: { findFirst: jest.Mock; update: jest.Mock };
    articleView: { createMany: jest.Mock };
  };
  let prisma: { $transaction: jest.Mock };
  let service: ArticleService;

  beforeEach(() => {
    transaction = {
      article: {
        findFirst: jest.fn().mockResolvedValue({ id: 'article-1' }),
        update: jest.fn().mockResolvedValue({ id: 'article-1' }),
      },
      articleView: {
        createMany: jest
          .fn()
          .mockResolvedValueOnce({ count: 1 })
          .mockResolvedValueOnce({ count: 0 }),
      },
    };
    prisma = {
      $transaction: jest.fn(
        async (callback: (tx: typeof transaction) => Promise<void>) =>
          callback(transaction),
      ),
    };
    service = new ArticleService(
      prisma as unknown as PrismaService,
      {} as FeedService,
    );
  });

  it('counts an account view once and atomically updates the total', async () => {
    await service.incrementViews('article-1', 'user-123', viewerId);
    await service.incrementViews('article-1', 'user-123', viewerId);

    expect(transaction.articleView.createMany).toHaveBeenCalledWith({
      data: {
        articleId: 'article-1',
        viewerKey: createHash('sha256').update('user:user-123').digest('hex'),
      },
      skipDuplicates: true,
    });
    expect(transaction.article.update).toHaveBeenCalledTimes(1);
  });

  it('does not increment the total when the reader already has a view', async () => {
    transaction.articleView.createMany
      .mockReset()
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });

    await service.incrementViews('article-1', undefined, viewerId);
    await service.incrementViews('article-1', undefined, viewerId);

    expect(transaction.articleView.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          articleId: 'article-1',
          viewerKey: createHash('sha256')
            .update(`browser:${viewerId}`)
            .digest('hex'),
        },
        skipDuplicates: true,
      }),
    );
    expect(transaction.article.update).toHaveBeenCalledTimes(1);
  });

  it('rejects anonymous views without a valid persistent browser UUID', async () => {
    await expect(
      service.incrementViews('article-1', undefined, 'not-a-uuid'),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('does not record views for drafts or missing articles', async () => {
    transaction.article.findFirst.mockResolvedValue(null);

    await expect(
      service.incrementViews('article-1', 'user-123', undefined),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(transaction.articleView.createMany).not.toHaveBeenCalled();
    expect(transaction.article.update).not.toHaveBeenCalled();
  });
});
