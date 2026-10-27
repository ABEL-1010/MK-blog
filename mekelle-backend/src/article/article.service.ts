import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import { AuditAction, ContentStatus, Prisma } from '../generated/prisma/client';
import { sanitizeArticleHtml } from '../common/sanitize/sanitize-html.util';
import { sendNewArticleEmail } from '../email/mailer';
import { FeedService } from '../feed/feed.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

// Relations returned with every article so the UI can show the author name,
// category, and tags without extra round-trips.
const ARTICLE_SELECT = {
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
} satisfies Prisma.ArticleSelect;

type ArticleWithRelations = Prisma.ArticleGetPayload<{ select: typeof ARTICLE_SELECT }>;

@Injectable()
export class ArticleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly feed: FeedService,
  ) {}

  // Broadcast a "just published" event to live-feed listeners.
  private notifyPublished(article: ArticleWithRelations): void {
    this.feed.publishArticle({
      id: article.id,
      slug: article.slug,
      title: article.title,
      author: { name: article.author.name, image: article.author.image },
      category: article.category ? { name: article.category.name } : null,
    });
  }

  // Email everyone (except the author) that a new article is live.
  // Fire-and-forget: never block or fail publishing on email problems.
  private async emailNewArticle(article: ArticleWithRelations): Promise<void> {
    try {
      const recipients = await this.prisma.user.findMany({
        where: { id: { not: article.authorId } },
        select: { email: true },
      });
      const emails = recipients.map((r) => r.email).filter(Boolean);
      const frontend = (process.env.FRONTEND_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

      await sendNewArticleEmail({
        recipients: emails,
        article: {
          title: article.title,
          excerpt: article.excerpt,
          url: `${frontend}/articles/${article.slug}`,
          authorName: article.author.name,
        },
      });
    } catch {
      // Swallow — notifications must not affect the publish flow.
    }
  }

  // Run notifications (live feed + email) and record the audit entry when an
  // article goes live.
  private onPublished(article: ArticleWithRelations): void {
    this.notifyPublished(article);
    void this.emailNewArticle(article);
    void this.prisma.auditLog
      .create({
        data: {
          action: AuditAction.ARTICLE_PUBLISHED,
          actorId: article.authorId,
          actorName: article.author.name,
          detail: article.title,
        },
      })
      .catch(() => undefined);
  }

  findAll(): Promise<ArticleWithRelations[]> {
    return this.prisma.article.findMany({
      orderBy: { createdAt: 'desc' },
      select: ARTICLE_SELECT,
    });
  }

  /** A writer's own articles — all statuses, including drafts — newest edits first. */
  findByAuthor(authorId: string): Promise<ArticleWithRelations[]> {
    return this.prisma.article.findMany({
      where: { authorId },
      orderBy: { updatedAt: 'desc' },
      select: ARTICLE_SELECT,
    });
  }

  async findOne(id: string): Promise<ArticleWithRelations> {
    const article = await this.prisma.article.findUnique({
      where: { id },
      select: ARTICLE_SELECT,
    });
    if (!article) {
      throw new NotFoundException(`Article ${id} not found`);
    }
    return article;
  }

  async findBySlug(slug: string): Promise<ArticleWithRelations> {
    const article = await this.prisma.article.findUnique({
      where: { slug },
      select: ARTICLE_SELECT,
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
    // Strip any unsafe markup from the rich-text body before it is stored.
    scalars.content = sanitizeArticleHtml(scalars.content);
    try {
      const article = await this.prisma.article.create({
        select: ARTICLE_SELECT,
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
      if (article.status === ContentStatus.PUBLISHED) {
        this.onPublished(article);
      }
      return article;
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async update(
    id: string,
    dto: UpdateArticleDto,
    actor: { id: string; isAdmin: boolean },
  ): Promise<ArticleWithRelations> {
    const current = await this.findOne(id);
    this.assertCanModify(current.authorId, actor);
    // Author is immutable — an article can't be reassigned to another writer.
    const { categoryId, tagIds, status, ...scalars } = dto;
    // Sanitize the body on edit too (content is optional on update).
    if (typeof scalars.content === 'string') {
      scalars.content = sanitizeArticleHtml(scalars.content);
    }
    const wasPublished = current.status === ContentStatus.PUBLISHED;
    try {
      const article = await this.prisma.article.update({
        where: { id },
        select: ARTICLE_SELECT,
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
      // Notify only on the draft → published transition (not on every edit).
      if (!wasPublished && article.status === ContentStatus.PUBLISHED) {
        this.onPublished(article);
      }
      return article;
    } catch (error) {
      throw this.mapWriteError(error);
    }
  }

  async remove(
    id: string,
    actor: { id: string; isAdmin: boolean },
  ): Promise<ArticleWithRelations> {
    const current = await this.findOne(id);
    this.assertCanModify(current.authorId, actor);
    return this.prisma.article.delete({ where: { id }, select: ARTICLE_SELECT });
  }

  // A writer may only modify their own articles; admins may modify any.
  private assertCanModify(authorId: string, actor: { id: string; isAdmin: boolean }): void {
    if (!actor.isAdmin && authorId !== actor.id) {
      throw new ForbiddenException('You can only modify your own articles');
    }
  }

  /** Count the first view per article and pseudonymous reader only. */
  async incrementViews(id: string, userId: string | undefined, visitorId: string | undefined): Promise<void> {
    if (!userId && !isVisitorId(visitorId)) {
      throw new BadRequestException('A valid X-Visitor-ID is required for anonymous views');
    }

    const identity = userId ? `user:${userId}` : `browser:${visitorId}`;
    const viewerKey = createHash('sha256').update(identity).digest('hex');

    await this.prisma.$transaction(async (transaction) => {
      const article = await transaction.article.findFirst({
        where: { id, status: ContentStatus.PUBLISHED },
        select: { id: true },
      });
      if (!article) {
        throw new NotFoundException(`Published article ${id} not found`);
      }

      const inserted = await transaction.articleView.createMany({
        data: { articleId: id, viewerKey },
        skipDuplicates: true,
      });
      if (inserted.count > 0) {
        await transaction.article.update({
          where: { id },
          data: { viewCount: { increment: 1 } },
        });
      }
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

function isVisitorId(value: string | undefined): boolean {
  return Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value,
      ),
  );
}
