import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditAction, ContentStatus, Prisma } from '../generated/prisma/client';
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

  /** Full profile + activity breakdown for one user. */
  async findOneDetail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        banned: true,
        emailVerified: true,
        image: true,
        createdAt: true,
        username: true,
        bio: true,
        headline: true,
        location: true,
        website: true,
        twitter: true,
        instagram: true,
        _count: {
          select: { articles: true, reviews: true, readingList: true, events: true },
        },
        articles: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            featured: true,
            editorial: true,
            viewCount: true,
            createdAt: true,
            publishedAt: true,
            category: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }

    const { _count, articles, ...profile } = user;

    const publishedCount = articles.filter((a) => a.status === ContentStatus.PUBLISHED).length;
    const draftCount = articles.filter((a) => a.status === ContentStatus.DRAFT).length;
    const totalViews = articles.reduce((sum, a) => sum + a.viewCount, 0);

    // Articles grouped by category (Uncategorized for those without one).
    const categoryMap = new Map<string, number>();
    for (const article of articles) {
      const name = article.category?.name ?? 'Uncategorized';
      categoryMap.set(name, (categoryMap.get(name) ?? 0) + 1);
    }
    const byCategory = [...categoryMap.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    return {
      ...profile,
      articleCount: _count.articles,
      reviewCount: _count.reviews,
      readingListCount: _count.readingList,
      eventCount: _count.events,
      publishedCount,
      draftCount,
      totalViews,
      byCategory,
      recentArticles: articles.slice(0, 10),
    };
  }

  async update(id: string, dto: UpdateUserDto, actor: { id: string; name?: string }) {
    const current = await this.prisma.user.findUnique({
      where: { id },
      select: { role: true, name: true },
    });
    if (!current) {
      throw new NotFoundException(`User ${id} not found`);
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: { ...USER_SELECT, _count: { select: { articles: true } } },
    });

    // Audit a role change (admin action).
    if (dto.role && dto.role !== current.role) {
      void this.prisma.auditLog
        .create({
          data: {
            action: AuditAction.ROLE_CHANGED,
            actorId: actor.id,
            actorName: actor.name ?? null,
            detail: `${current.name}: ${current.role} → ${dto.role}`,
          },
        })
        .catch(() => undefined);
    }

    const { _count, ...rest } = user;
    return { ...rest, articleCount: _count.articles };
  }

  async remove(id: string) {
    await this.ensureExists(id);
    // Article.author is onDelete: Cascade, so this also removes their articles.
    await this.prisma.user.delete({ where: { id } });
  }

  /** All active login sessions (newest first) — user, IP, device, expiry. */
  listSessions() {
    return this.prisma.session.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        ipAddress: true,
        userAgent: true,
        impersonatedBy: true,
        createdAt: true,
        expiresAt: true,
        user: { select: { id: true, name: true, email: true, role: true, image: true } },
      },
    });
  }

  /** Revoke (sign out) a single session. Idempotent. */
  async revokeSession(id: string) {
    await this.prisma.session.deleteMany({ where: { id } });
  }

  /** Recent audit-log entries (newest first), optionally filtered by action. */
  listAuditLogs(action?: AuditAction) {
    return this.prisma.auditLog.findMany({
      where: action ? { action } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
  }

  private async ensureExists(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
  }
}
