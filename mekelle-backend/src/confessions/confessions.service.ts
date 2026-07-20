import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConfessionDto } from './dto/create-confession.dto';
import { CreateConfessionCommentDto } from './dto/create-confession-comment.dto';

@Injectable()
export class ConfessionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Every confession, newest first, each with its comments (oldest first). */
  async list() {
    return this.prisma.confession.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        comments: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  /** Post a new (anonymous) confession. */
  async create(dto: CreateConfessionDto) {
    return this.prisma.confession.create({
      data: { text: dto.text },
      include: { comments: true },
    });
  }

  /** Add a comment to a confession. */
  async addComment(confessionId: string, dto: CreateConfessionCommentDto) {
    const confession = await this.prisma.confession.findUnique({
      where: { id: confessionId },
      select: { id: true },
    });
    if (!confession) {
      throw new NotFoundException(`Confession ${confessionId} not found`);
    }
    return this.prisma.confessionComment.create({
      data: { confessionId, text: dto.text },
    });
  }

  /** Admin moderation: edit a confession's text. */
  async update(id: string, dto: CreateConfessionDto) {
    const confession = await this.prisma.confession.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!confession) {
      throw new NotFoundException(`Confession ${id} not found`);
    }
    return this.prisma.confession.update({
      where: { id },
      data: { text: dto.text },
      include: { comments: { orderBy: { createdAt: 'asc' } } },
    });
  }

  /** Admin moderation: edit a comment's text. */
  async updateComment(commentId: string, dto: CreateConfessionCommentDto) {
    const comment = await this.prisma.confessionComment.findUnique({
      where: { id: commentId },
      select: { id: true },
    });
    if (!comment) {
      throw new NotFoundException(`Comment ${commentId} not found`);
    }
    return this.prisma.confessionComment.update({
      where: { id: commentId },
      data: { text: dto.text },
    });
  }

  /** Admin moderation: delete a confession (its comments cascade). */
  async remove(id: string) {
    const confession = await this.prisma.confession.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!confession) {
      throw new NotFoundException(`Confession ${id} not found`);
    }
    await this.prisma.confession.delete({ where: { id } });
  }

  /** Admin moderation: delete a single comment. */
  async removeComment(commentId: string) {
    const comment = await this.prisma.confessionComment.findUnique({
      where: { id: commentId },
      select: { id: true },
    });
    if (!comment) {
      throw new NotFoundException(`Comment ${commentId} not found`);
    }
    await this.prisma.confessionComment.delete({ where: { id: commentId } });
  }
}
