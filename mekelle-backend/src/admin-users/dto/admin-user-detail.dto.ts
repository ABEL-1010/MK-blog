import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CategoryBreakdownDto {
  @ApiProperty({ example: 'Film' })
  category: string;

  @ApiProperty({ example: 4 })
  count: number;
}

class RecentArticleDto {
  @ApiProperty({ example: 'cm9art0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'The Best Films of 2023' })
  title: string;

  @ApiProperty({ example: 'the-best-films-of-2023' })
  slug: string;

  @ApiProperty({ example: 'PUBLISHED' })
  status: string;

  @ApiProperty({ example: 120 })
  viewCount: number;
}

/** Full user profile + activity stats for the admin user page. */
export class AdminUserDetailDto {
  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Writer' })
  name: string;

  @ApiProperty({ example: 'writer@mekelle.local' })
  email: string;

  @ApiProperty({ example: 'WRITER' })
  role: string;

  @ApiPropertyOptional({ example: false, nullable: true })
  banned: boolean | null;

  @ApiProperty({ example: true })
  emailVerified: boolean;

  @ApiPropertyOptional({ nullable: true })
  image: string | null;

  @ApiPropertyOptional({ nullable: true })
  username: string | null;

  @ApiPropertyOptional({ nullable: true })
  bio: string | null;

  @ApiPropertyOptional({ nullable: true })
  headline: string | null;

  @ApiPropertyOptional({ nullable: true })
  location: string | null;

  @ApiPropertyOptional({ nullable: true })
  website: string | null;

  @ApiPropertyOptional({ nullable: true })
  twitter: string | null;

  @ApiPropertyOptional({ nullable: true })
  instagram: string | null;

  @ApiProperty({ example: 12, description: 'Total articles authored' })
  articleCount: number;

  @ApiProperty({ example: 9 })
  publishedCount: number;

  @ApiProperty({ example: 3 })
  draftCount: number;

  @ApiProperty({ example: 1450, description: 'Total views across all articles' })
  totalViews: number;

  @ApiProperty({ example: 2, description: 'Reviews authored' })
  reviewCount: number;

  @ApiProperty({ example: 5, description: 'Articles saved to reading list' })
  readingListCount: number;

  @ApiProperty({ example: 1, description: 'Events created' })
  eventCount: number;

  @ApiProperty({ type: CategoryBreakdownDto, isArray: true })
  byCategory: CategoryBreakdownDto[];

  @ApiProperty({ type: RecentArticleDto, isArray: true })
  recentArticles: RecentArticleDto[];

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}
