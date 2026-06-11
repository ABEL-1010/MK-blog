import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContentStatus, ReviewType } from '../../generated/prisma/client';

/** Shape the API returns for a review — mirrors the `Review` model. */
export class ReviewResponseDto {
  @ApiProperty({ example: 'cm9rev0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'A Quiet, Devastating Masterpiece' })
  title: string;

  @ApiProperty({ example: 'a-quiet-devastating-masterpiece' })
  slug: string;

  @ApiProperty({ enum: ReviewType, example: ReviewType.MOVIE })
  type: ReviewType;

  @ApiProperty({ example: 'Past Lives' })
  subjectTitle: string;

  @ApiPropertyOptional({ example: 'Celine Song', nullable: true })
  subjectCreator: string | null;

  @ApiPropertyOptional({ example: 5, nullable: true, description: 'Rating out of 5' })
  rating: number | null;

  @ApiPropertyOptional({ example: 'A tender meditation on roads not taken.', nullable: true })
  excerpt: string | null;

  @ApiProperty({ example: 'Full review body in markdown...' })
  content: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/covers/past-lives.jpg', nullable: true })
  coverImage: string | null;

  @ApiProperty({ enum: ContentStatus, example: ContentStatus.PUBLISHED })
  status: ContentStatus;

  @ApiProperty({ example: false })
  featured: boolean;

  @ApiProperty({ example: 0, description: 'Number of times the review has been viewed' })
  viewCount: number;

  @ApiPropertyOptional({ example: '2026-06-10T12:00:00.000Z', format: 'date-time', nullable: true })
  publishedAt: Date | null;

  @ApiProperty({ example: 'cm9author000u8s8p2h9a1bc', description: 'ID of the writer' })
  authorId: string;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  updatedAt: Date;
}
