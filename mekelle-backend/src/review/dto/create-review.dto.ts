import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ContentStatus, ReviewType } from '../../generated/prisma/client';

/**
 * Shape for POST /reviews. Like an article, the `author` is taken from the
 * authenticated session, not the request body.
 */
export class CreateReviewDto {
  @ApiProperty({ example: 'A Quiet, Devastating Masterpiece', minLength: 2, maxLength: 120 })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title: string;

  @ApiProperty({
    example: 'a-quiet-devastating-masterpiece',
    minLength: 2,
    maxLength: 160,
    description: 'URL-friendly identifier (lowercase letters, numbers and hyphens)',
  })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase letters, numbers and hyphens',
  })
  slug: string;

  @ApiProperty({ enum: ReviewType, example: ReviewType.MOVIE, description: 'What is being reviewed' })
  @IsEnum(ReviewType)
  type: ReviewType;

  @ApiProperty({
    example: 'Past Lives',
    maxLength: 200,
    description: 'Title of the book / movie / album being reviewed',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  subjectTitle: string;

  @ApiPropertyOptional({
    example: 'Celine Song',
    maxLength: 200,
    description: 'Author / director / artist',
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  subjectCreator?: string;

  @ApiPropertyOptional({ example: 5, minimum: 1, maximum: 5, description: 'Rating out of 5' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ example: 'A tender meditation on roads not taken.', maxLength: 280 })
  @IsOptional()
  @IsString()
  @MaxLength(280)
  excerpt?: string;

  @ApiProperty({ example: 'Full review body in markdown...', minLength: 10 })
  @IsString()
  @MinLength(10)
  content: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/covers/past-lives.jpg' })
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

  @ApiPropertyOptional({ example: false, default: false, description: 'Mark as a featured review' })
  @IsOptional()
  @IsBoolean()
  featured?: boolean;
}
