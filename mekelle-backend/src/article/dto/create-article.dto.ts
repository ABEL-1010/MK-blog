import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ContentStatus } from '../../generated/prisma/client';

/**
 * Shape for POST /articles — the WRITE model a client sends to create an article.
 *
 * Relation fields (`categoryId`, `tagIds`) are plain IDs here, not nested
 * objects: the client references existing rows by id, and the service turns
 * them into Prisma `connect` operations. Server-owned fields are intentionally
 * absent — `id`, `viewCount`, `createdAt`, `publishedAt`, and crucially the
 * `author`, which is taken from the authenticated session, NOT the request body
 * (otherwise a writer could publish as someone else).
 */
export class CreateArticleDto {
  @ApiProperty({ example: 'The Best Films of 2023', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title: string;

  @ApiProperty({
    example: 'the-best-films-of-2023',
    minLength: 2,
    maxLength: 160,
    description: 'URL-friendly identifier (lowercase letters, numbers and hyphens)',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase letters, numbers and hyphens (e.g. "the-best-films")',
  })
  slug: string;

  @ApiProperty({ example: 'Full article body in markdown...', minLength: 10 })
  @IsString()
  @MinLength(10)
  content: string;

  @ApiPropertyOptional({
    example: 'A look back at the year in cinema.',
    maxLength: 280,
    description: 'Short summary shown in listings',
  })
  @IsOptional()
  @IsString()
  @MaxLength(280)
  excerpt?: string;

  @ApiPropertyOptional({
    example: 'https://cdn.example.com/covers/films-2023.jpg',
    description: 'Cover image URL',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  coverImage?: string;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication state. Setting PUBLISHED stamps publishedAt automatically.',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @ApiPropertyOptional({ example: false, default: false, description: 'Mark as a featured article' })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description: 'Mark as part of the Editorial Weekly',
  })
  @IsOptional()
  @IsBoolean()
  editorial?: boolean;

  @ApiPropertyOptional({ example: 6, minimum: 0, description: 'Estimated reading time in minutes' })
  @IsOptional()
  @IsInt()
  @Min(0)
  readMinutes?: number;

  @ApiPropertyOptional({
    example: 'cm9cat0000u8s8p2h9a1bc',
    description: 'ID of the category to file the article under',
  })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['cm9tag0000u8s8p2h9a1bc'],
    description: 'IDs of tags to attach to the article',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[];
}
