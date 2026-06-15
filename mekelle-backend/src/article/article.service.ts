import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContentStatus, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

// Relations returned with every article so the UI can show the author name,
// category, and tags without extra round-trips.
const ARTICLE_INCLUDE = {
  author: {
    select: { id: true, name: true, image: true, username: true, headline: true },
  },
  category: true,
  tags: true,
} satisfies Prisma.ArticleInclude;

type ArticleWithRelations = Prisma.ArticleGetPayload<{ include: typeof ARTICLE_INCLUDE }>;

@Injectable()
export class ArticleService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<ArticleWithRelations[]> {
    return this.prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
      include: ARTICLE_INCLUDE,
    });
  }

  /** A writer's own articles — all statuses, including drafts — newest edits first. */
  findByAuthor(authorId: string): Promise<ArticleWithRelations[]> {
    return this.prisma.article.findMany({
      where: { authorId },
      orderBy: { updatedAt: 'desc' },
      include: ARTICLE_INCLUDE,
    });
  }

  async findOne(id: string): Promise<ArticleWithRelations> {
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: ARTICLE_INCLUDE,
    });
    if (!article) {
      throw new NotFoundException(`Article ${id} not found`);
    }
    return article;
  }

  async findBySlug(slug: string): Promise<ArticleWithRelations> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      include: ARTICLE_INCLUDE,
    });
    if (!article) {
      throw new NotFoundException(`Article "${slug}" not found`);
    }
    return article;
  }

  async create(authorId: string, dto: CreateArticleDto): Promise<ArticleWithRelations> {
    // Pull relation ids out of the DTO; the rest are plain scalar columns.
    // `authorId` comes from the authenticated session, not the request body.
    const { categoryId, tagIds, status, ...scalars } = dto;
    try {
      return await this.prisma.article.create({
        include: ARTICLE_INCLUDE,
        data: {
          ...scalars,
          status,
          publishedAt: this.publishedAtFor(status),
          // Relations are wired with `connect` — link to existing rows by id.
          author: { connect: { id: authorId } },
          category: categoryId ? { connect: { id: categoryId } } : undefined,
          tags: tagIds?.length
            ? { connect: tagIds.map((id) => ({ id })) }
            : undefined,
        },
      });
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async update(id: string, dto: UpdateArticleDto): Promise<ArticleWithRelations> {
    const current = await this.findOne(id);
    // Author is immutable — an article can't be reassigned to another writer.
    const { categoryId, tagIds, status, ...scalars } = dto;
    try {
      return await this.prisma.article.update({
        where: { id },
        include: ARTICLE_INCLUDE,
        data: {
          ...scalars,
          status,
          // Stamp publishedAt the first time it transitions to PUBLISHED.
          publishedAt:
            status === ContentStatus.PUBLISHED && !current.publishedAt
              ? new Date()
              : undefined,
          // categoryId provided → move it; omitted → leave unchanged.
          category: categoryId ? { connect: { id: categoryId } } : undefined,
          // tagIds provided → replace the whole set; omitted → leave unchanged.
          tags: tagIds ? { set: tagIds.map((tagId) => ({ id: tagId })) } : undefined,
        },
      });
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async remove(id: string): Promise<ArticleWithRelations> {
    await this.findOne(id);
    return this.prisma.article.delete({ where: { id }, include: ARTICLE_INCLUDE });
  }

  /** Record a read. updateMany is a no-op (not a 404) when the id doesn't exist. */
  async incrementViews(id: string): Promise<void> {
    await this.prisma.article.updateMany({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  }

  // publishedAt is server-owned: set it when an article is created as PUBLISHED,
  // otherwise leave it null (drafts have no publish date).
  private publishedAtFor(status?: ContentStatus): Date | undefined {
    return status === ContentStatus.PUBLISHED ? new Date() : undefined;
  }

  // Translate Prisma write errors into meaningful HTTP responses instead of 500s.
  private mapWriteError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        // Unique constraint — only `slug` is unique on Article.
        return new ConflictException('An article with this slug already exists');
      }
      if (error.code === 'P2025') {
        // A `connect` target (author, category or tag) does not exist.
        return new BadRequestException(
          'Referenced author, category or tag does not exist',
        );
      }
    }
    return error;
  }
}
