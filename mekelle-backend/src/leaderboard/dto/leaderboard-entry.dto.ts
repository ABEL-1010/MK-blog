import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LeaderboardZScoresDto {
  @ApiProperty({ example: 1.42 })
  articles: number;

  @ApiProperty({ example: 0.87, description: 'z-score of log(1 + views)' })
  views: number;

  @ApiProperty({
    example: 0.31,
    description: 'z-score of the Wilson lower bound of the save rate',
  })
  saveRate: number;

  @ApiProperty({
    example: -0.12,
    description: 'z-score of log(1 + comments received)',
  })
  comments: number;
}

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

  @ApiProperty({
    example: 4810,
    description: 'Unique views on published articles',
  })
  viewCount: number;

  @ApiProperty({
    example: 120,
    description: 'Reading-list saves of published articles',
  })
  saveCount: number;

  @ApiProperty({
    example: 57,
    description:
      "Comments received on published articles, excluding the author's own",
  })
  commentsReceived: number;

  @ApiProperty({ example: 154, description: 'articles×10 + comments×1' })
  points: number;

  @ApiProperty({
    enum: ['statistical', 'points'],
    description:
      'statistical when the ML service ranked the board, points when it fell back',
  })
  rankingMethod: 'statistical' | 'points';

  @ApiPropertyOptional({
    nullable: true,
    example: 1.2345,
    description: 'Weighted sum of z-scores; null in points mode',
  })
  score: number | null;

  @ApiProperty({ example: 0.025, description: 'saves / views' })
  saveRate: number;

  @ApiPropertyOptional({
    nullable: true,
    example: 0.0211,
    description: '95% Wilson lower bound of the save rate; null in points mode',
  })
  saveRateLower: number | null;

  @ApiPropertyOptional({ type: LeaderboardZScoresDto, nullable: true })
  zScores: LeaderboardZScoresDto | null;
}
