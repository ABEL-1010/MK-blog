import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AdminUserResponseDto {
  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Mekelle Writer' })
  name: string;

  @ApiProperty({ example: 'writer@mekelle.local' })
  email: string;

  @ApiProperty({ example: 'WRITER', description: 'Comma-separated role string' })
  role: string;

  @ApiPropertyOptional({ example: false, nullable: true })
  banned: boolean | null;

  @ApiProperty({ example: true })
  emailVerified: boolean;

  @ApiPropertyOptional({ example: null, nullable: true })
  image: string | null;

  @ApiProperty({ example: 7, description: 'Number of articles authored' })
  articleCount: number;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}
