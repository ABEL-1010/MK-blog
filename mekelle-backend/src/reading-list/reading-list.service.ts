import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, ReadingListItem } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  /** The articles a user has saved, newest save first (with author/category/tags). */
  async findMyList(userId: string) {
    const items = await this.prisma.readingListItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        article: {
          include: {
            author: {
              select: { id: true, name: true, image: true, username: true, headline: true },
            },
            category: true,
            tags: true,
          },
        },
      },
    });
    return items.map((item) => item.article);
  }

  /**
   * Save an article. Idempotent — saving an already-saved article is a no-op
   * thanks to the @@unique([userId, articleId]) constraint + upsert.
   */
  async save(userId: string, articleId: string): Promise<ReadingListItem> {
    try {
      return await this.prisma.readingListItem.upsert({
        where: { userId_articleId: { userId, articleId } },
        create: { userId, articleId },
        update: {},
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === 'P2003' || error.code === 'P2025')
      ) {
        // Foreign key violation — the article doesn't exist.
        throw new BadRequestException(`Article ${articleId} does not exist`);
      }
      throw error;
    }
  }

  /** Remove an article from the list. Idempotent — no 404 if it wasn't saved. */
  async remove(userId: string, articleId: string): Promise<void> {
    await this.prisma.readingListItem.deleteMany({ where: { userId, articleId } });
  }
}
