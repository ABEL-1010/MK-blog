import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Public author profile (a user with the WRITER or ADMIN role). */
export class AuthorResponseDto {
  @ApiProperty({ example: 'cm9author000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Writer' })
  name: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/avatars/1.jpg', nullable: true })
  image: string | null;

  @ApiPropertyOptional({ example: 'mekelle-writer', nullable: true })
  username: string | null;

  @ApiPropertyOptional({ example: 'Words about film, music and books.', nullable: true })
  bio: string | null;

  @ApiPropertyOptional({ example: 'Writer & film critic', nullable: true })
  headline: string | null;

  @ApiPropertyOptional({ example: 'Mekelle, Ethiopia', nullable: true })
  location: string | null;

  @ApiPropertyOptional({ example: 'https://example.com', nullable: true })
  website: string | null;

  @ApiPropertyOptional({ example: 'mekellewriter', nullable: true })
  twitter: string | null;

  @ApiPropertyOptional({ example: 'mekellewriter', nullable: true })
  instagram: string | null;

  @ApiProperty({ example: 12, description: 'Number of articles by this author' })
  articleCount: number;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}
