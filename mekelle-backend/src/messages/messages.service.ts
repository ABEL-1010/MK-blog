import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const SENDER_SELECT = { id: true, name: true, image: true } satisfies Prisma.UserSelect;

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  /** All messages in a writer's thread, oldest first. */
  getThread(userId: string) {
    return this.prisma.message.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      include: { sender: { select: SENDER_SELECT } },
    });
  }

  /** A writer sends a message to the admins. */
  sendAsWriter(userId: string, body: string) {
    return this.prisma.message.create({
      data: { userId, senderId: userId, fromAdmin: false, body },
      include: { sender: { select: SENDER_SELECT } },
    });
  }

  /** An admin replies in a writer's thread. */
  replyAsAdmin(userId: string, adminId: string, body: string) {
    return this.prisma.message.create({
      data: { userId, senderId: adminId, fromAdmin: true, body },
      include: { sender: { select: SENDER_SELECT } },
    });
  }

  /**
   * Mark the *other* party's messages in a thread as read.
   * - reader = writer  → mark admin messages read
   * - reader = admin   → mark writer messages read
   */
  async markRead(userId: string, reader: 'writer' | 'admin') {
    await this.prisma.message.updateMany({
      where: { userId, fromAdmin: reader === 'writer', readAt: null },
      data: { readAt: new Date() },
    });
  }

  /**
   * Admin inbox: one row per non-admin user (so admins can start a conversation
   * with anyone). Threads with activity sort first (newest), the rest A→Z.
   */
  async listThreads() {
    const users = await this.prisma.user.findMany({
      where: { NOT: { role: { contains: 'ADMIN' } } },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { body: true, fromAdmin: true, createdAt: true },
        },
      },
    });

    // Unread = writer→admin messages not yet read, grouped per thread.
    const unread = await this.prisma.message.groupBy({
      by: ['userId'],
      where: { fromAdmin: false, readAt: null },
      _count: { _all: true },
    });
    const unreadMap = new Map(unread.map((u) => [u.userId, u._count._all]));

    return users
      .map((u) => ({
        user: { id: u.id, name: u.name, email: u.email, image: u.image },
        lastMessage: u.messages[0] ?? null,
        unread: unreadMap.get(u.id) ?? 0,
      }))
      .sort((a, b) => {
        const at = a.lastMessage?.createdAt.getTime() ?? 0;
        const bt = b.lastMessage?.createdAt.getTime() ?? 0;
        if (at !== bt) return bt - at; // most recent activity first
        return a.user.name.localeCompare(b.user.name); // no messages → A→Z
      });
  }
}
