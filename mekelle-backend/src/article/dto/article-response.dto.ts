import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContentStatus } from '../../generated/prisma/client';
import { CategoryResponseDto } from '../../category/dto/category-response.dto';
import { TagResponseDto } from '../../tag/dto/tag-response.dto';

/** Lightweight author summary embedded in article responses. */
export class ArticleAuthorDto {
  @ApiProperty({ example: 'cm9author000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Writer' })
  name: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/avatars/1.jpg', nullable: true })
  image: string | null;

  @ApiPropertyOptional({ example: 'mekelle-writer', nullable: true })
  username: string | null;

  @ApiPropertyOptional({ example: 'Writer & film critic', nullable: true })
  headline: string | null;
}

/**
 * Shape for what the API RETURNS for an article — the READ model.
 *
 * Why it exists (separate from CreateArticleDto):
 *  - The create/update DTOs describe what a client may SEND; this describes
 *    what the server SENDS BACK. They are deliberately different — e.g. the
 *    client never sends `id`, `viewCount`, `createdAt`; the server always does.
 *  - It is the contract for Swagger / API docs: `@ApiOkResponse({ type: ... })`
 *    points here so the generated docs show the real response shape.
 *  - It keeps internal columns out of the public payload. If the Article model
 *    ever grows a sensitive/internal field, it won't leak just because Prisma
 *    selected it — only fields listed here are part of the documented contract.
 *
 * Mirror this to the `Article` model in prisma/schema.prisma.
 */
export class ArticleResponseDto {
  @ApiProperty({ example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'The Best Films of 2023' })
  title: string;

  @ApiProperty({ example: 'the-best-films-of-2023', description: 'URL-friendly identifier' })
  slug: string;

  @ApiPropertyOptional({
    example: 'A look back at the year in cinema.',
    nullable: true,
    description: 'Short summary shown in listings',
  })
  excerpt: string | null;

  @ApiProperty({ example: 'Full article body in markdown...' })
  content: string;

  @ApiPropertyOptional({
    example: 'https://cdn.example.com/covers/films-2023.jpg',
    nullable: true,
  })
  coverImage: string | null;

  @ApiProperty({
    enum: ContentStatus,
    example: ContentStatus.PUBLISHED,
    description: 'Publication state',
  })
  status: ContentStatus;

  @ApiProperty({ example: false, description: 'Whether the article is featured' })
  featured: boolean;

  @ApiProperty({ example: false, description: 'Whether the article is part of the Editorial Weekly' })
  editorial: boolean;

  @ApiProperty({
    example: 0,
    description: 'Unique first-time views recorded since unique-view tracking began',
  })
  viewCount: number;

  @ApiPropertyOptional({ example: 6, nullable: true, description: 'Estimated reading time in minutes' })
  readMinutes: number | null;

  @ApiPropertyOptional({
    example: '2026-06-10T12:00:00.000Z',
    format: 'date-time',
    nullable: true,
    description: 'When the article was published (null while a draft)',
  })
  publishedAt: Date | null;

  @ApiProperty({ example: 'cm9author000u8s8p2h9a1bc', description: 'ID of the writer' })
  authorId: string;

  @ApiPropertyOptional({
    example: 'cm9cat0000u8s8p2h9a1bc',
    nullable: true,
    description: 'ID of the category, if assigned',
  })
  categoryId: string | null;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  updatedAt: Date;

  @ApiProperty({ type: ArticleAuthorDto, description: 'The writer who authored this article' })
  author: ArticleAuthorDto;

  @ApiPropertyOptional({ type: CategoryResponseDto, nullable: true })
  category: CategoryResponseDto | null;

  @ApiProperty({ type: TagResponseDto, isArray: true })
  tags: TagResponseDto[];
}
