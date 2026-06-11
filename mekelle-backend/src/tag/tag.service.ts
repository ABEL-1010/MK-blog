import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Tag } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@Injectable()
export class TagService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<Tag[]> {
    return this.prisma.tag.findMany({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string): Promise<Tag> {
    const tag = await this.prisma.tag.findUnique({ where: { id } });
    if (!tag) {
      throw new NotFoundException(`Tag ${id} not found`);
    }
    return tag;
  }

  async create(dto: CreateTagDto): Promise<Tag> {
    try {
      return await this.prisma.tag.create({ data: dto });
    } catch (error) {
      throw this.toConflict(error);
    }
  }

  async update(id: string, dto: UpdateTagDto): Promise<Tag> {
    await this.findOne(id);
    try {
      return await this.prisma.tag.update({ where: { id }, data: dto });
    } catch (error) {
      throw this.toConflict(error);
    }
  }

  async remove(id: string): Promise<Tag> {
    await this.findOne(id);
    return this.prisma.tag.delete({ where: { id } });
  }

  private toConflict(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = (error.meta?.target as string[] | undefined)?.join(', ') ?? 'name or slug';
      return new ConflictException(`A tag with this ${target} already exists`);
    }
    return error;
  }
}
