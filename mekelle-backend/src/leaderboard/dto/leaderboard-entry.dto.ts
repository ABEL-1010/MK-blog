import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LeaderboardEntryDto {
  @ApiProperty({ example: 1 })
  rank: number;

  @ApiProperty({ example: 'cm9user000u8s8p2h9a1bc' })
  id: string;

  @ApiProperty({ example: 'Brave_Cedar_4821' })
  name: string;

  @ApiPropertyOptional({ nullable: true })
  image: string | null;

  @ApiPropertyOptional({ nullable: true })
  username: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Writer & film critic' })
  headline: string | null;

  @ApiProperty({ example: 12, description: 'Published articles' })
  articleCount: number;

  @ApiProperty({ example: 34, description: 'Comments written' })
  commentCount: number;

  @ApiProperty({ example: 154, description: 'articles×10 + comments×1' })
  points: number;
}
