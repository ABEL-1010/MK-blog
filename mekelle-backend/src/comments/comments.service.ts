import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

const AUTHOR_SELECT = {
  id: true,
  name: true,
  image: true,
  username: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Every comment across the blog (flat, newest first) for admin moderation. */
  async listAll() {
    return this.prisma.comment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: AUTHOR_SELECT },
        article: { select: { id: true, title: true, slug: true } },
      },
    });
  }

  /** Top-level comments for an article, each with its replies (one level deep). */
  async listForArticle(articleId: string) {
    return this.prisma.comment.findMany({
      where: { articleId, parentId: null },
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: AUTHOR_SELECT },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: { author: { select: AUTHOR_SELECT } },
        },
      },
    });
  }

  async create(articleId: string, authorId: string, dto: CreateCommentDto) {
    // Make sure the article exists before commenting.
    const article = await this.prisma.article.findUnique({
      where: { id: articleId },
      select: { id: true },
    });
    if (!article) {
      throw new NotFoundException(`Article ${articleId} not found`);
    }

    if (dto.parentId) {
      // Replies are one level deep: the parent must exist, belong to this
      // article, and itself be a top-level comment.
      const parent = await this.prisma.comment.findUnique({
        where: { id: dto.parentId },
        select: { id: true, articleId: true, parentId: true },
      });
      if (!parent || parent.articleId !== articleId) {
        throw new BadRequestException('Parent comment not found on this article');
      }
      if (parent.parentId) {
        throw new BadRequestException('Replies can only be one level deep');
      }
    }

    return this.prisma.comment.create({
      data: {
        articleId,
        authorId,
        parentId: dto.parentId ?? null,
        body: dto.body,
      },
      include: {
        author: { select: AUTHOR_SELECT },
        replies: { include: { author: { select: AUTHOR_SELECT } } },
      },
    });
  }

  async update(id: string, actor: { id: string; isAdmin: boolean }, dto: UpdateCommentDto) {
    const comment = await this.getOrThrow(id);
    // The author may edit their own comment; admins may edit any (moderation).
    if (comment.authorId !== actor.id && !actor.isAdmin) {
      throw new ForbiddenException('You can only edit your own comment');
    }
    return this.prisma.comment.update({
      where: { id },
      data: { body: dto.body },
      include: {
        author: { select: AUTHOR_SELECT },
        replies: { include: { author: { select: AUTHOR_SELECT } } },
      },
    });
  }

  async remove(id: string, actor: { id: string; isAdmin: boolean }) {
    const comment = await this.getOrThrow(id);
    // The comment's author, the article's author, or any admin may delete.
    const isOwner = comment.authorId === actor.id;
    const isArticleAuthor = comment.article.authorId === actor.id;
    if (!isOwner && !isArticleAuthor && !actor.isAdmin) {
      throw new ForbiddenException('Not allowed to delete this comment');
    }
    // Deleting a parent cascades to its replies (onDelete: Cascade).
    await this.prisma.comment.delete({ where: { id } });
  }

  private async getOrThrow(id: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true, article: { select: { authorId: true } } },
    });
    if (!comment) {
      throw new NotFoundException(`Comment ${id} not found`);
    }
    return comment;
  }
}
