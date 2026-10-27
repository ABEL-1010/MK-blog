import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const AUTHOR_SELECT = {
  id: true,
  name: true,
  image: true,
  username: true,
  bio: true,
  headline: true,
  location: true,
  website: true,
  twitter: true,
  instagram: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

// Authors are users carrying the WRITER or ADMIN role (role is a comma-string).
const AUTHOR_ROLE_FILTER: Prisma.UserWhereInput = {
  OR: [{ role: { contains: 'WRITER' } }, { role: { contains: 'ADMIN' } }],
};

@Injectable()
export class AuthorsService {
  constructor(private readonly prisma: PrismaService) {}

  /** All authors, ordered by article count desc → powers "top contributors". */
  async findAll() {
    const authors = await this.prisma.user.findMany({
      where: AUTHOR_ROLE_FILTER,
      select: { ...AUTHOR_SELECT, _count: { select: { articles: true } } },
      orderBy: { articles: { _count: 'desc' } },
    });
    return authors.map(({ _count, ...author }) => ({
      ...author,
      articleCount: _count.articles,
    }));
  }

  /** One author plus their published articles, newest first. */
  async findOne(id: string) {
    const author = await this.prisma.user.findFirst({
      where: { id, ...AUTHOR_ROLE_FILTER },
      select: {
        ...AUTHOR_SELECT,
        _count: { select: { articles: true } },
        articles: {
          where: { status: ContentStatus.PUBLISHED },
          orderBy: { publishedAt: 'desc' },
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            content: true,
            coverImage: true,
            status: true,
            featured: true,
            editorial: true,
            viewCount: true,
            readMinutes: true,
            publishedAt: true,
            createdAt: true,
            updatedAt: true,
            authorId: true,
            categoryId: true,
            author: {
              select: { id: true, name: true, image: true, username: true, headline: true },
            },
            category: true,
            tags: true,
          },
        },
      },
    });

    if (!author) {
      throw new NotFoundException(`Author ${id} not found`);
    }

    const { _count, ...rest } = author;
    return { ...rest, articleCount: _count.articles };
  }
}
