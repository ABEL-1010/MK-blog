import { ApiProperty } from '@nestjs/swagger';

export class TagResponseDto {
  @ApiProperty({ example: 'cm9tag0000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: "Editor's Pick" })
  name: string;

  @ApiProperty({ example: 'editors-pick', description: 'URL-friendly identifier' })
  slug: string;

  @ApiProperty({ example: '2026-06-10T12:00:00.000Z', format: 'date-time' })
  createdAt: Date;
}
