import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Article, ContentStatus, Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@Injectable()
export class ArticleService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Article[]> {
    return this.prisma.article.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string): Promise<Article> {
    const article = await this.prisma.article.findUnique({ where: { id } });
    if (!article) {
      throw new NotFoundException(`Article ${id} not found`);
    }
    return article;
  }

  async create(authorId: string, dto: CreateArticleDto): Promise<Article> {
    // Pull relation ids out of the DTO; the rest are plain scalar columns.
    // `authorId` comes from the authenticated session, not the request body.
    const { categoryId, tagIds, status, ...scalars } = dto;
    try {
      return await this.prisma.article.create({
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

  async update(id: string, dto: UpdateArticleDto): Promise<Article> {
    const current = await this.findOne(id);
    // Author is immutable — an article can't be reassigned to another writer.
    const { categoryId, tagIds, status, ...scalars } = dto;
    try {
      return await this.prisma.article.update({
        where: { id },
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

  async remove(id: string): Promise<Article> {
    await this.findOne(id);
    return this.prisma.article.delete({ where: { id } });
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
