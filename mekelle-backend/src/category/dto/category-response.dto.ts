import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CategoryResponseDto {
  @ApiProperty({ example: 'cm9x7v6yx0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Film' })
  name: string;

  @ApiProperty({ example: 'film', description: 'URL-friendly identifier' })
  slug: string;

  @ApiPropertyOptional({ example: 'Reviews and essays about cinema.', nullable: true })
  description: string | null;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  updatedAt: Date;
}
