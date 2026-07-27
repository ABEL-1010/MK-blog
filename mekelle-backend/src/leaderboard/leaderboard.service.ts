import { Injectable } from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

// Points: a published article is worth far more than a comment, so the board
// rewards writing without ignoring engagement.
const ARTICLE_POINTS = 10;
const COMMENT_POINTS = 1;
const TOP_N = 50;

// Authors are users carrying the WRITER or ADMIN role (role is a comma-string).
const AUTHOR_ROLE_FILTER: Prisma.UserWhereInput = {
  OR: [{ role: { contains: 'WRITER' } }, { role: { contains: 'ADMIN' } }],
};

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  /** Authors ranked by points (published articles + comments), best first. */
  async list() {
    const authors = await this.prisma.user.findMany({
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
    });

    return authors
      .map((author) => {
        const articleCount = author._count.articles;
        const commentCount = author._count.comments;
        const points = articleCount * ARTICLE_POINTS + commentCount * COMMENT_POINTS;
        return {
          id: author.id,
          name: author.name,
          image: author.image,
          username: author.username,
          headline: author.headline,
          articleCount,
          commentCount,
          points,
        };
      })
      // Only rank contributors who have actually done something.
      .filter((a) => a.points > 0)
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.articleCount - a.articleCount ||
          a.name.localeCompare(b.name),
      )
      .slice(0, TOP_N)
      .map((author, index) => ({ rank: index + 1, ...author }));
  }
}
