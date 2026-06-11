import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContentStatus, Prisma, Review } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Review[]> {
    return this.prisma.review.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) {
      throw new NotFoundException(`Review ${id} not found`);
    }
    return review;
  }

  async create(authorId: string, dto: CreateReviewDto): Promise<Review> {
    const { status, ...scalars } = dto;
    try {
      return await this.prisma.review.create({
        data: {
          ...scalars,
          status,
          publishedAt: this.publishedAtFor(status),
          author: { connect: { id: authorId } },
        },
      });
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async update(id: string, dto: UpdateReviewDto): Promise<Review> {
    const current = await this.findOne(id);
    const { status, ...scalars } = dto;
    try {
      return await this.prisma.review.update({
        where: { id },
        data: {
          ...scalars,
          status,
          publishedAt:
            status === ContentStatus.PUBLISHED && !current.publishedAt
              ? new Date()
              : undefined,
        },
      });
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async remove(id: string): Promise<Review> {
    await this.findOne(id);
    return this.prisma.review.delete({ where: { id } });
  }

  private publishedAtFor(status?: ContentStatus): Date | undefined {
    return status === ContentStatus.PUBLISHED ? new Date() : undefined;
  }

  private mapWriteError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new ConflictException('A review with this slug already exists');
      }
      if (error.code === 'P2025') {
        return new BadRequestException('Referenced author does not exist');
      }
    }
    return error;
  }
}
