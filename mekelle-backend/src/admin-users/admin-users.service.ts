import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

const USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  banned: true,
  emailVerified: true,
  image: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class AdminUsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const users = await this.prisma.user.findMany({
      select: { ...USER_SELECT, _count: { select: { articles: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return users.map(({ _count, ...user }) => ({
      ...user,
      articleCount: _count.articles,
    }));
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.ensureExists(id);
    const user = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: { ...USER_SELECT, _count: { select: { articles: true } } },
    });
    const { _count, ...rest } = user;
    return { ...rest, articleCount: _count.articles };
  }

  async remove(id: string) {
    await this.ensureExists(id);
    // Article.author is onDelete: Cascade, so this also removes their articles.
    await this.prisma.user.delete({ where: { id } });
  }

  private async ensureExists(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
